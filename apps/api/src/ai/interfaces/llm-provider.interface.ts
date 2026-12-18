/**
 * Porta de provedor de LLM (ADR-004).
 * Abstracao para permitir troca de provedor (NVIDIA NIM, OpenAI, Anthropic).
 * NVIDIA NIM Free Tier tem limites de requisicoes/tokens: controle obrigatorio.
 */
export interface LLMMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

export interface LLMCompletionOptions {
  model?: string;
  temperature?: number;
  maxTokens?: number;
  topP?: number;
  stream?: boolean;
}

export interface LLMCompletionResult {
  text: string;
  model: string;
  promptTokens: number;
  completionTokens: number;
  totalTokens: number;
  estimatedCost?: number;
  latencyMs: number;
  finishReason: string;
}

export interface TokenCountResult {
  tokens: number;
  estimatedCost?: number;
}

export interface StructuredOutput<T = any> {
  data: T;
  valid: boolean;
  errors?: string[];
}

export interface LLMProviderPort {
  readonly providerType: string;
  readonly defaultModel: string;

  complete(messages: LLMMessage[], options?: LLMCompletionOptions): Promise<LLMCompletionResult>;
  countTokens(text: string, model?: string): Promise<TokenCountResult>;
  validateStructuredOutput<T = any>(text: string, schema?: any): Promise<StructuredOutput<T>>;
  isAvailable(): Promise<boolean>;
  getRateLimitInfo(): Promise<{ remaining?: number; resetAt?: Date }>;
}
