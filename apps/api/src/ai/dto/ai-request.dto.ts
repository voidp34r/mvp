import { IsString, IsOptional, MinLength, MaxLength, IsBoolean, IsNumber } from 'class-validator';

export class AIChatRequest {
  @IsString()
  @MinLength(1)
  @MaxLength(10000)
  message!: string;

  @IsOptional()
  @IsString()
  model?: string;

  @IsOptional()
  @IsNumber()
  temperature?: number;

  @IsOptional()
  @IsBoolean()
  stream?: boolean;
}

export class AIChatResponse {
  @IsString()
  response!: string;

  @IsString()
  model!: string;

  @IsNumber()
  promptTokens!: number;

  @IsNumber()
  completionTokens!: number;

  @IsNumber()
  totalTokens!: number;

  @IsOptional()
  @IsNumber()
  estimatedCost?: number;

  @IsNumber()
  latencyMs!: number;
}

export class AITaskExtractionRequest {
  @IsString()
  @MinLength(1)
  @MaxLength(10000)
  content!: string;

  @IsOptional()
  @IsBoolean()
  requireConfirmation?: boolean;
}

export class AISummaryRequest {
  @IsString()
  @MinLength(1)
  @MaxLength(50000)
  content!: string;

  @IsOptional()
  @IsString()
  type?: 'daily' | 'document';
}

export class AIPreferenceUpdate {
  @IsOptional()
  @IsString()
  model?: string;

  @IsOptional()
  @IsNumber()
  maxTokensPerRequest?: number;

  @IsOptional()
  @IsNumber()
  maxTokensPerDay?: number;

  @IsOptional()
  @IsNumber()
  temperature?: number;

  @IsOptional()
  @IsBoolean()
  requireConfirmation?: boolean;

  @IsOptional()
  @IsBoolean()
  enabled?: boolean;
}
