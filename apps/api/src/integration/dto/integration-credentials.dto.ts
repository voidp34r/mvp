import { IsString, IsOptional } from 'class-validator';

export class IntegrationCredentialsDto {
  @IsString()
  accessToken!: string;

  @IsOptional()
  @IsString()
  refreshToken?: string;

  @IsOptional()
  @IsString()
  tokenExpiresAt?: string;

  @IsOptional()
  @IsString()
  scope?: string;
}
