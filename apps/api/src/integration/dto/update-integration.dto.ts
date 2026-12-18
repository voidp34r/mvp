import { IsString, IsOptional, IsEnum, IsObject } from 'class-validator';
import { IntegrationStatus } from '@prisma/client';

export class UpdateIntegrationDto {
  @IsOptional()
  @IsString()
  name?: string;

  @IsOptional()
  @IsEnum(IntegrationStatus)
  status?: IntegrationStatus;

  @IsOptional()
  @IsObject()
  config?: any;
}
