import {
  Controller,
  Post,
  Body,
  Get,
  UseGuards,
  UseInterceptors,
  Query,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { AuthService } from './auth.service';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import { ForgotPasswordDto } from './dto/forgot-password.dto';
import { ResetPasswordDto } from './dto/reset-password.dto';
import { RateLimitGuard } from './guards/rate-limit.guard';
import { AuditInterceptor } from './interceptors/audit.interceptor';
import { Public, SessionToken } from './decorators';

@Controller('auth')
@UseInterceptors(AuditInterceptor)
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Public()
  @Post('register')
  @HttpCode(HttpStatus.CREATED)
  async register(@Body() dto: RegisterDto) {
    return this.authService.register({
      email: dto.email,
      password: dto.password,
      name: dto.name,
    });
  }

  @Public()
  @Post('login')
  @UseGuards(RateLimitGuard)
  @HttpCode(HttpStatus.OK)
  async login(@Body() dto: LoginDto) {
    return this.authService.login({
      email: dto.email,
      password: dto.password,
    });
  }

  @Post('logout')
  @HttpCode(HttpStatus.OK)
  async logout(@SessionToken() sessionToken: string) {
    const userId = await this.authService.getUserIdFromSession(sessionToken);
    if (!userId) {
      return { success: true };
    }
    return this.authService.logout({ userId, sessionToken });
  }

  @Post('sessions/revoke-all')
  @HttpCode(HttpStatus.OK)
  async revokeAllSessions(@SessionToken() sessionToken: string) {
    const userId = await this.authService.getUserIdFromSession(sessionToken);
    if (!userId) {
      return { success: true };
    }
    return this.authService.revokeAllSessions({ userId });
  }

  @Get('me')
  async me(@SessionToken() sessionToken: string) {
    return this.authService.me(sessionToken);
  }

  @Public()
  @Post('forgot-password')
  @HttpCode(HttpStatus.OK)
  async forgotPassword(@Body() dto: ForgotPasswordDto) {
    return this.authService.requestPasswordReset({ email: dto.email });
  }

  @Public()
  @Post('reset-password')
  @HttpCode(HttpStatus.OK)
  async resetPassword(@Body() dto: ResetPasswordDto) {
    return this.authService.resetPassword({
      token: dto.token,
      newPassword: dto.newPassword,
    });
  }

  @Get('audit-logs')
  async getAuditLogs(@Query('userId') userId?: string, @Query('limit') limit?: string) {
    return this.authService.getAuditLogs(userId, limit ? parseInt(limit, 10) : 50);
  }
}
