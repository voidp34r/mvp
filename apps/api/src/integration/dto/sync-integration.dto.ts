import { IsOptional, IsEnum } from 'class-validator';
import { SyncDirection } from '@prisma/client';

export class SyncIntegrationDto {
  @IsOptional()
  @IsEnum(SyncDirection)
  direction?: SyncDirection;
}
