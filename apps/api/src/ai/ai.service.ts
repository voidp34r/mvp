import {
  Injectable,
  Logger,
  ForbiddenException,
  BadRequestException,
  Inject,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import type { LLMProviderPort } from './interfaces/llm-provider.interface';
import { LLMMessage, LLMCompletionOptions } from './interfaces/llm-provider.interface';
import { NVIDIANIMProvider } from './providers/nvidia-nim.provider';
import { detectPromptInjection, sanitizePrompt } from './utils/prompt-injection';
import { AIProviderType, AIActionType } from '@prisma/client';

/**
 * Registro de provedores de LLM disponiveis (ADR-004).
 * Novos provedores sao adicionados aqui.
 */
const PROVIDERS: Record<string, new () => LLMProviderPort> = {
  nvidia_nim: NVIDIANIMProvider,
};

@Injectable()
export class AIService {
  private readonly logger = new Logger(AIService.name);

  constructor(
    private readonly prisma: PrismaService,
    @Inject('AI_PROVIDER') private readonly llmProvider: LLMProviderPort
  ) {}

  private getProvider(type: string): LLMProviderPort {
    const ProviderClass = PROVIDERS[type];
    if (!ProviderClass) {
      throw new BadRequestException('Provedor de IA nao suportado: ' + type);
    }
    return new ProviderClass();
  }

  async getUserPreference(userId: string) {
    let pref = await this.prisma.aIPreference.findUnique({ where: { userId } });
    if (!pref) {
      pref = await this.prisma.aIPreference.create({
        data: { userId, provider: AIProviderType.NVIDIA_NIM },
      });
    }
    return pref;
  }

  async chat(userId: string, dto: any) {
    const pref = await this.getUserPreference(userId);
    if (!pref.enabled) {
      throw new ForbiddenException('Modulo de IA desabilitado para este usuario');
    }

    // Protecao contra prompt injection
    const injection = detectPromptInjection(dto.message);
    if (injection.detected) {
      this.logger.warn('Prompt injection detectado para usuario ' + userId);
      throw new BadRequestException('Conteudo bloqueado por seguranca (prompt injection)');
    }
    const safeMessage = sanitizePrompt(dto.message);

    // Controle de tokens
    const tokenCount = await this.llmProvider.countTokens(safeMessage, pref.model);
    if (tokenCount.tokens > pref.maxTokensPerRequest) {
      throw new BadRequestException('Mensagem excede o limite de tokens por requisicao');
    }

    const provider = this.getProvider(pref.provider);
    const messages: LLMMessage[] = [
      {
        role: 'system',
        content:
          'Voce e um assistente de produtividade do Command Center. Responda em portugues de forma clara e objetiva.',
      },
      { role: 'user', content: safeMessage },
    ];

    const options: LLMCompletionOptions = {
      model: pref.model,
      temperature: pref.temperature,
      maxTokens: pref.maxTokensPerRequest,
    };

    const result = await provider.complete(messages, options);

    // Registra uso de IA
    await this.logUsage(userId, pref.provider, pref.model, AIActionType.CHAT, result, dto.message);

    return {
      response: result.text,
      model: result.model,
      promptTokens: result.promptTokens,
      completionTokens: result.completionTokens,
      totalTokens: result.totalTokens,
      estimatedCost: result.estimatedCost,
      latencyMs: result.latencyMs,
    };
  }

  async extractTasks(userId: string, dto: any, requireConfirmation: boolean = true) {
    const pref = await this.getUserPreference(userId);
    if (!pref.enabled) {
      throw new ForbiddenException('Modulo de IA desabilitado para este usuario');
    }

    const injection = detectPromptInjection(dto.content);
    if (injection.detected) {
      throw new BadRequestException('Conteudo bloqueado por seguranca (prompt injection)');
    }

    const systemPrompt =
      'Extraia tarefas do seguinte texto. Retorne um JSON com a estrutura: { tasks: [{ title: string, description?: string, priority: "LOW"|"MEDIUM"|"HIGH"|"URGENT", dueDate?: string }] }. Apenas tarefas claramente mencionadas.';

    const messages: LLMMessage[] = [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: dto.content },
    ];

    const provider = this.getProvider(pref.provider);
    const result = await provider.complete(messages, {
      model: pref.model,
      temperature: 0.3,
      maxTokens: pref.maxTokensPerRequest,
    });

    // Validacao de saida estruturada
    const validation = await provider.validateStructuredOutput(result.text);
    if (!validation.valid) {
      throw new BadRequestException(
        'Falha ao validar saida da IA: ' + (validation.errors?.join(', ') || 'desconhecido')
      );
    }

    await this.logUsage(
      userId,
      pref.provider,
      pref.model,
      AIActionType.TASK_EXTRACTION,
      result,
      dto.content
    );

    return {
      suggestedTasks: validation.data,
      requireConfirmation: requireConfirmation || pref.requireConfirmation,
      model: result.model,
      totalTokens: result.totalTokens,
      estimatedCost: result.estimatedCost,
    };
  }

  async summarize(userId: string, dto: any) {
    const pref = await this.getUserPreference(userId);
    if (!pref.enabled) {
      throw new ForbiddenException('Modulo de IA desabilitado para este usuario');
    }

    const injection = detectPromptInjection(dto.content);
    if (injection.detected) {
      throw new BadRequestException('Conteudo bloqueado por seguranca (prompt injection)');
    }

    const type = dto.type || 'daily';
    const systemPrompt =
      type === 'daily'
        ? 'Faça um resumo diário executivo do seguinte conteúdo. Destaque tarefas pendentes, prazos e decisões importantes.'
        : 'Faça um resumo do seguinte documento. Inclua os pontos principais e ação necessária.';

    const messages: LLMMessage[] = [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: dto.content },
    ];

    const provider = this.getProvider(pref.provider);
    const result = await provider.complete(messages, {
      model: pref.model,
      temperature: 0.5,
      maxTokens: pref.maxTokensPerRequest,
    });

    const actionType =
      type === 'daily' ? AIActionType.SUMMARY_DAILY : AIActionType.SUMMARY_DOCUMENT;
    await this.logUsage(userId, pref.provider, pref.model, actionType, result, dto.content);

    return {
      summary: result.text,
      type,
      model: result.model,
      totalTokens: result.totalTokens,
      estimatedCost: result.estimatedCost,
    };
  }

  async updatePreference(userId: string, dto: any) {
    return this.prisma.aIPreference.upsert({
      where: { userId },
      update: dto,
      create: { userId, ...dto },
    });
  }

  async getUsageLogs(userId: string, limit = 50) {
    return this.prisma.aIUsageLog.findMany({
      where: { userId },
      take: limit,
      orderBy: { createdAt: 'desc' },
    });
  }

  async getDailyTokenUsage(userId: string): Promise<number> {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const logs = await this.prisma.aIUsageLog.findMany({
      where: { userId, createdAt: { gte: today } },
    });
    return logs.reduce((sum, log) => sum + log.totalTokens, 0);
  }

  private async logUsage(
    userId: string | undefined,
    provider: string,
    model: string,
    actionType: string,
    result: any,
    _inputText: string
  ) {
    try {
      await this.prisma.aIUsageLog.create({
        data: {
          provider: provider as any,
          model,
          actionType: actionType as any,
          promptTokens: result.promptTokens,
          completionTokens: result.completionTokens,
          totalTokens: result.totalTokens,
          estimatedCost: result.estimatedCost ?? null,
          latencyMs: result.latencyMs,
          userId: userId ?? null,
          success: true,
        },
      });
    } catch (err: any) {
      this.logger.error('Falha ao registrar uso de IA: ' + err.message);
    }
  }
}
