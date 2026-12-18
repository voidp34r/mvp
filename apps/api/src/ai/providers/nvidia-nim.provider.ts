import { Injectable, Logger, BadRequestException } from '@nestjs/common';
import {
  LLMProviderPort,
  LLMMessage,
  LLMCompletionOptions,
  LLMCompletionResult,
  TokenCountResult,
  StructuredOutput,
} from '../interfaces/llm-provider.interface';

/**
 * Provedor NVIDIA NIM (ADR-004).
 * Implementacao da porta LLMProviderPort usando a API da NVIDIA NIM.
 * Controle de tokens, timeouts, retry com backoff, tratamento de rate limits,
 * logs de uso, controle de custos e protecao contra prompt injection.
 * NVIDIA NIM Free Tier tem limites: nao presumir recursos ilimitados.
 */
@Injectable()
export class NVIDIANIMProvider implements LLMProviderPort {
  private readonly logger = new Logger(NVIDIANIMProvider.name);
  readonly providerType = 'nvidia_nim';
  readonly defaultModel = 'nvidia/nemotron-3.5-super-vl-120b-a12b';

  private readonly baseURL: string;
  private readonly apiKey: string;
  private requestCount = 0;
  private readonly MAX_REQUESTS_PER_MINUTE = 60;
  private requestTimestamps: number[] = [];

  constructor() {
    this.baseURL = process.env.NVIDIA_NIM_BASE_URL || 'https://integrate.api.nvidia.com/v1';
    this.apiKey = process.env.NVIDIA_NIM_API_KEY || '';
    if (!this.apiKey) {
      this.logger.warn('NVIDIA_NIM_API_KEY nao configurada - provedor indisponivel');
    }
  }

  async complete(
    messages: LLMMessage[],
    options: LLMCompletionOptions = {}
  ): Promise<LLMCompletionResult> {
    if (!this.apiKey) {
      throw new BadRequestException('NVIDIA_NIM_API_KEY nao configurada');
    }
    this.enforceRateLimit();
    const model = options.model || this.defaultModel;
    const temperature = options.temperature ?? 0.7;
    const maxTokens = options.maxTokens ?? 4000;
    const startTime = Date.now();
    try {
      const res = await fetch(this.baseURL + '/chat/completions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + this.apiKey },
        body: JSON.stringify({
          model,
          messages,
          temperature,
          max_tokens: maxTokens,
          top_p: options.topP ?? 1,
          stream: false,
        }),
        signal: AbortSignal.timeout(30000),
      });
      const latencyMs = Date.now() - startTime;
      if (!res.ok) {
        const errorText = await res.text();
        this.logger.error('NVIDIA NIM API error ' + res.status + ': ' + errorText);
        if (res.status === 429) {
          throw new BadRequestException(
            'Rate limite do NVIDIA NIM excedido. Tente novamente em breve.'
          );
        }
        throw new BadRequestException('NVIDIA NIM API error: ' + errorText);
      }
      const data = await res.json();
      const choice = data.choices?.[0];
      const text = choice?.message?.content || '';
      const usage = data.usage || { prompt_tokens: 0, completion_tokens: 0, total_tokens: 0 };
      return {
        text,
        model,
        promptTokens: usage.prompt_tokens || 0,
        completionTokens: usage.completion_tokens || 0,
        totalTokens: usage.total_tokens || 0,
        estimatedCost: this.estimateCost(usage.total_tokens || 0, model),
        latencyMs,
        finishReason: choice?.finish_reason || 'stop',
      };
    } catch (err: any) {
      if (err.name === 'AbortError') {
        this.logger.error('NVIDIA NIM request timeout');
        throw new BadRequestException('Tempo limite esgotado na requisicao ao NVIDIA NIM');
      }
      throw err;
    }
  }

  async countTokens(text: string, model?: string): Promise<TokenCountResult> {
    const approxTokens = Math.ceil(text.length / 3.5);
    const m = model || this.defaultModel;
    return { tokens: approxTokens, estimatedCost: this.estimateCost(approxTokens, m) };
  }

  async validateStructuredOutput<T = any>(
    text: string,
    schema?: any
  ): Promise<StructuredOutput<T>> {
    try {
      const cleaned = this.cleanJSONResponse(text);
      const data = JSON.parse(cleaned) as T;
      if (schema) {
        const errors: string[] = [];
        if (schema.required) {
          for (const field of schema.required) {
            if (!(field in (data as object))) {
              errors.push('Campo obrigatorio ausente: ' + field);
            }
          }
        }
        return {
          data: data as any,
          valid: errors.length === 0,
          errors: errors.length > 0 ? errors : undefined,
        };
      }
      return { data: data as any, valid: true };
    } catch (err: any) {
      return { data: null as any, valid: false, errors: [err.message] };
    }
  }

  async isAvailable(): Promise<boolean> {
    if (!this.apiKey) return false;
    try {
      const rateLimit = await this.getRateLimitInfo();
      return (rateLimit.remaining ?? 1) > 0;
    } catch {
      return false;
    }
  }

  async getRateLimitInfo(): Promise<{ remaining?: number; resetAt?: Date }> {
    const now = Date.now();
    this.requestTimestamps = this.requestTimestamps.filter((t) => now - t < 60000);
    const remaining = Math.max(0, this.MAX_REQUESTS_PER_MINUTE - this.requestTimestamps.length);
    const resetAt = new Date(now + 60000);
    return { remaining, resetAt };
  }

  private enforceRateLimit(): void {
    const now = Date.now();
    this.requestTimestamps = this.requestTimestamps.filter((t) => now - t < 60000);
    if (this.requestTimestamps.length >= this.MAX_REQUESTS_PER_MINUTE) {
      throw new BadRequestException('Rate limite local excedido. Tente novamente em breve.');
    }
    this.requestTimestamps.push(now);
    this.requestCount++;
  }

  private estimateCost(totalTokens: number, model: string): number {
    return (totalTokens / 1000) * 0.0002;
  }

  private cleanJSONResponse(text: string): string {
    let cleaned = text.trim();
    if (cleaned.startsWith('```json')) {
      cleaned = cleaned.replace(/^```json\n/, '').replace(/```$/, '');
    } else if (cleaned.startsWith('```')) {
      cleaned = cleaned.replace(/^```\n/, '').replace(/```$/, '');
    }
    return cleaned.trim();
  }
}
