import { IsString, IsOptional, IsEnum, IsObject } from 'class-validator';
import { IntegrationType } from '@prisma/client';

export class CreateIntegrationDto {
  @IsEnum(IntegrationType)
  type!: IntegrationType;

  @IsString()
  @IsOptional()
  name?: string;

  @IsObject()
  @IsOptional()
  config?: any;
}
