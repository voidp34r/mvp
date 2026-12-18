import { IsString, IsEmail, IsOptional } from 'class-validator';
import { Role } from '@command-center/shared';

export class AuthResponseDto {
  @IsString()
  accessToken!: string;

  @IsString()
  userId!: string;

  @IsEmail()
  email!: string;

  @IsString()
  name!: string;

  @IsOptional()
  role?: Role;
}
