import {
  Controller,
  Post,
  Get,
  Patch,
  Body,
  UseInterceptors,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { AIService } from './ai.service';
import { SessionToken } from '../auth/decorators';
import { AuditInterceptor } from '../auth/interceptors/audit.interceptor';

@Controller('ai')
@UseInterceptors(AuditInterceptor)
export class AIController {
  constructor(private readonly aiService: AIService) {}

  @Post('chat')
  @HttpCode(HttpStatus.OK)
  async chat(@SessionToken() sessionToken: string, @Body() dto: any) {
    const userId = await this.getUserId(sessionToken);
    return this.aiService.chat(userId, dto);
  }

  @Post('extract-tasks')
  @HttpCode(HttpStatus.OK)
  async extractTasks(@SessionToken() sessionToken: string, @Body() dto: any) {
    const userId = await this.getUserId(sessionToken);
    return this.aiService.extractTasks(userId, dto);
  }

  @Post('summarize')
  @HttpCode(HttpStatus.OK)
  async summarize(@SessionToken() sessionToken: string, @Body() dto: any) {
    const userId = await this.getUserId(sessionToken);
    return this.aiService.summarize(userId, dto);
  }

  @Patch('preference')
  @HttpCode(HttpStatus.OK)
  async updatePreference(@SessionToken() sessionToken: string, @Body() dto: any) {
    const userId = await this.getUserId(sessionToken);
    return this.aiService.updatePreference(userId, dto);
  }

  @Get('usage')
  @HttpCode(HttpStatus.OK)
  async getUsage(@SessionToken() sessionToken: string) {
    const userId = await this.getUserId(sessionToken);
    return this.aiService.getUsageLogs(userId, 50);
  }

  @Get('daily-tokens')
  @HttpCode(HttpStatus.OK)
  async getDailyTokens(@SessionToken() sessionToken: string) {
    const userId = await this.getUserId(sessionToken);
    return this.aiService.getDailyTokenUsage(userId);
  }

  private async getUserId(sessionToken: string): Promise<string> {
    const { PrismaService } = await import('../prisma/prisma.service');
    const prisma = new PrismaService();
    await prisma.$connect();
    try {
      const session = await prisma.session.findUnique({ where: { sessionToken } });
      if (!session || session.expires < new Date()) {
        throw new Error('Sessao invalida ou expirada');
      }
      return session.userId;
    } finally {
      await prisma.$disconnect();
    }
  }
}
