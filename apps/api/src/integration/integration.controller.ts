import {
  Controller,
  Post,
  Get,
  Patch,
  Delete,
  Body,
  Param,
  Query,
  UseInterceptors,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { IntegrationService } from './integration.service';
import { CreateIntegrationDto } from './dto/create-integration.dto';
import { UpdateIntegrationDto } from './dto/update-integration.dto';
import { IntegrationCredentialsDto } from './dto/integration-credentials.dto';
import { SyncIntegrationDto } from './dto/sync-integration.dto';
import { SessionToken } from '../auth/decorators';
import { AuditInterceptor } from '../auth/interceptors/audit.interceptor';

@Controller('integrations')
@UseInterceptors(AuditInterceptor)
export class IntegrationController {
  constructor(private readonly integrationService: IntegrationService) {}

  @Get()
  @HttpCode(HttpStatus.OK)
  async list(@SessionToken() sessionToken: string) {
    const userId = await this.getUserId(sessionToken);
    return this.integrationService.listIntegrations(userId);
  }

  @Post()
  @HttpCode(HttpStatus.CREATED)
  async create(@SessionToken() sessionToken: string, @Body() dto: CreateIntegrationDto) {
    const userId = await this.getUserId(sessionToken);
    return this.integrationService.createIntegration(userId, dto);
  }

  @Patch(':id')
  @HttpCode(HttpStatus.OK)
  async update(
    @SessionToken() sessionToken: string,
    @Param('id') id: string,
    @Body() dto: UpdateIntegrationDto
  ) {
    const userId = await this.getUserId(sessionToken);
    return this.integrationService.updateIntegration(userId, id, dto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.OK)
  async remove(@SessionToken() sessionToken: string, @Param('id') id: string) {
    const userId = await this.getUserId(sessionToken);
    return this.integrationService.deleteIntegration(userId, id);
  }

  @Post(':id/credentials')
  @HttpCode(HttpStatus.OK)
  async saveCredentials(
    @SessionToken() sessionToken: string,
    @Param('id') id: string,
    @Body() dto: IntegrationCredentialsDto
  ) {
    const userId = await this.getUserId(sessionToken);
    return this.integrationService.saveCredentials(userId, id, dto);
  }

  @Get(':id/credentials')
  @HttpCode(HttpStatus.OK)
  async getCredential(@SessionToken() sessionToken: string, @Param('id') id: string) {
    const userId = await this.getUserId(sessionToken);
    return this.integrationService.getCredential(userId, id);
  }

  @Delete(':id/credentials')
  @HttpCode(HttpStatus.OK)
  async revokeAccess(@SessionToken() sessionToken: string, @Param('id') id: string) {
    const userId = await this.getUserId(sessionToken);
    return this.integrationService.revokeAccess(userId, id);
  }

  @Post(':id/sync')
  @HttpCode(HttpStatus.OK)
  async sync(
    @SessionToken() sessionToken: string,
    @Param('id') id: string,
    @Body() dto: SyncIntegrationDto
  ) {
    const userId = await this.getUserId(sessionToken);
    return this.integrationService.syncIntegration(userId, id, dto);
  }

  @Get(':id/sync-logs')
  @HttpCode(HttpStatus.OK)
  async syncLogs(
    @SessionToken() sessionToken: string,
    @Param('id') id: string,
    @Query('limit') limit?: string
  ) {
    const userId = await this.getUserId(sessionToken);
    return this.integrationService.getSyncLogs(userId, id, limit ? parseInt(limit, 10) : 20);
  }

  @Get(':id/status')
  @HttpCode(HttpStatus.OK)
  async status(@SessionToken() sessionToken: string, @Param('id') id: string) {
    const userId = await this.getUserId(sessionToken);
    return this.integrationService.checkStatus(userId, id);
  }

  private async getUserId(sessionToken: string): Promise<string> {
    // Lookup userId from session table (shared with auth/tasks)
    // Import PrismaService is avoided to keep controller lean; use a small inline approach
    const { PrismaService } = require('../prisma/prisma.service');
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
