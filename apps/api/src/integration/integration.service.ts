import { Injectable, Logger, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateIntegrationDto } from './dto/create-integration.dto';
import { UpdateIntegrationDto } from './dto/update-integration.dto';
import { IntegrationCredentialsDto } from './dto/integration-credentials.dto';
import { SyncIntegrationDto } from './dto/sync-integration.dto';
import { IntegrationConnectorPort } from './interfaces/integration-connector.interface';
import { GitHubConnector } from './connectors/github-connector';
import { encryptCredential } from './encryption';
import { IntegrationStatus, SyncStatus } from '@prisma/client';

/**
 * Registro de conectores disponiveis (ADR-003 - porta/adaptador).
 * Novos conectores sao adicionados aqui.
 */
const CONNECTORS: Record<string, new () => IntegrationConnectorPort> = {
  github: GitHubConnector,
};

@Injectable()
export class IntegrationService {
  private readonly logger = new Logger(IntegrationService.name);

  constructor(private readonly prisma: PrismaService) {}

  private getConnector(type: string): IntegrationConnectorPort {
    const ConnectorClass = CONNECTORS[type];
    if (!ConnectorClass) {
      throw new BadRequestException(`Conector nao suportado: ${type}`);
    }
    return new ConnectorClass();
  }

  async listIntegrations(userId: string) {
    return this.prisma.integration.findMany({
      where: { userId },
      include: {
        credentials: {
          select: { id: true, scope: true, tokenExpiresAt: true, createdAt: true, updatedAt: true },
        },
        syncLogs: { take: 5, orderBy: { createdAt: 'desc' } },
      },
      orderBy: { updatedAt: 'desc' },
    });
  }

  async createIntegration(userId: string, dto: CreateIntegrationDto) {
    const existing = await this.prisma.integration.findFirst({
      where: { userId, type: dto.type },
    });
    if (existing) {
      throw new BadRequestException(`Integracao do tipo ${dto.type} ja existe para este usuario`);
    }

    const integration = await this.prisma.integration.create({
      data: {
        type: dto.type,
        name: dto.name ?? dto.type,
        config: dto.config ?? null,
        status: IntegrationStatus.PENDING_AUTH,
        userId,
      },
    });

    this.logger.log(`Integracao criada: ${integration.id} (${dto.type}) para ${userId}`);
    return integration;
  }

  async updateIntegration(userId: string, id: string, dto: UpdateIntegrationDto) {
    const integration = await this.prisma.integration.findFirst({
      where: { id, userId },
    });
    if (!integration) {
      throw new NotFoundException('Integracao nao encontrada');
    }

    return this.prisma.integration.update({
      where: { id },
      data: { name: dto.name, status: dto.status, config: dto.config },
    });
  }

  async deleteIntegration(userId: string, id: string) {
    const integration = await this.prisma.integration.findFirst({
      where: { id, userId },
    });
    if (!integration) {
      throw new NotFoundException('Integracao nao encontrada');
    }

    // Revoga acesso antes de excluir
    const creds = await this.prisma.integrationCredential.findUnique({
      where: { integrationId: id },
    });
    if (creds) {
      try {
        const connector = this.getConnector(integration.type);
        await connector.revokeAccess(creds as any);
      } catch (err: any) {
        this.logger.warn(`Falha ao revogar acesso ao excluir integracao ${id}: ${err.message}`);
      }
    }

    await this.prisma.integration.delete({ where: { id } });
    this.logger.log(`Integracao excluida: ${id} por ${userId}`);
    return { success: true };
  }

  async saveCredentials(userId: string, integrationId: string, dto: IntegrationCredentialsDto) {
    const integration = await this.prisma.integration.findFirst({
      where: { id: integrationId, userId },
    });
    if (!integration) {
      throw new NotFoundException('Integracao nao encontrada');
    }

    // Criptografa credenciais antes de armazenar (ADR-005)
    const encryptedAccessToken = encryptCredential(dto.accessToken);
    const encryptedRefreshToken = dto.refreshToken ? encryptCredential(dto.refreshToken) : null;

    const existing = await this.prisma.integrationCredential.findUnique({
      where: { integrationId },
    });

    let credentials;
    if (existing) {
      credentials = await this.prisma.integrationCredential.update({
        where: { integrationId },
        data: {
          accessToken: encryptedAccessToken,
          refreshToken: encryptedRefreshToken,
          tokenExpiresAt: dto.tokenExpiresAt ? new Date(dto.tokenExpiresAt) : null,
          scope: dto.scope ?? null,
        },
      });
    } else {
      credentials = await this.prisma.integrationCredential.create({
        data: {
          integrationId,
          accessToken: encryptedAccessToken,
          refreshToken: encryptedRefreshToken,
          tokenExpiresAt: dto.tokenExpiresAt ? new Date(dto.tokenExpiresAt) : null,
          scope: dto.scope ?? null,
        },
      });
    }

    // Marca integração como ativa apos salvar credenciais
    await this.prisma.integration.update({
      where: { id: integrationId },
      data: { status: IntegrationStatus.ACTIVE },
    });

    this.logger.log(`Credenciais salvas (criptografadas) para integracao ${integrationId}`);
    return { success: true, credentialId: credentials.id };
  }

  async getCredential(userId: string, integrationId: string) {
    const integration = await this.prisma.integration.findFirst({
      where: { id: integrationId, userId },
      include: { credentials: true },
    });
    if (!integration || !integration.credentials) {
      throw new NotFoundException('Credenciais nao encontradas');
    }
    // Nao retorna o token descriptografado via API; apenas metadados
    return {
      id: integration.credentials.id,
      scope: integration.credentials.scope,
      tokenExpiresAt: integration.credentials.tokenExpiresAt,
      createdAt: integration.credentials.createdAt,
      updatedAt: integration.credentials.updatedAt,
    };
  }

  async revokeAccess(userId: string, integrationId: string) {
    const integration = await this.prisma.integration.findFirst({
      where: { id: integrationId, userId },
    });
    if (!integration) {
      throw new NotFoundException('Integracao nao encontrada');
    }

    const creds = await this.prisma.integrationCredential.findUnique({
      where: { integrationId },
    });
    if (creds) {
      const connector = this.getConnector(integration.type);
      await connector.revokeAccess(creds as any);
      await this.prisma.integrationCredential.delete({ where: { integrationId } });
    }

    await this.prisma.integration.update({
      where: { id: integrationId },
      data: { status: IntegrationStatus.INACTIVE },
    });

    this.logger.log(`Acesso revogado para integracao ${integrationId} por ${userId}`);
    return { success: true };
  }

  async syncIntegration(userId: string, integrationId: string, dto: SyncIntegrationDto) {
    const integration = await this.prisma.integration.findFirst({
      where: { id: integrationId, userId },
      include: { credentials: true },
    });
    if (!integration) {
      throw new NotFoundException('Integracao nao encontrada');
    }
    if (!integration.credentials) {
      throw new BadRequestException('Credenciais nao configuradas para esta integracao');
    }

    const connector = this.getConnector(integration.type);

    // Cria log de sincronizacao
    const syncLog = await this.prisma.integrationSyncLog.create({
      data: {
        integrationId,
        status: SyncStatus.RUNNING,
        direction: dto.direction ?? 'INBOUND',
        startedAt: new Date(),
      },
    });

    let result;
    let attempts = 0;
    const maxAttempts = 3;

    try {
      const isInitial = !integration.lastSyncAt;
      result = isInitial
        ? await connector.syncInitial(integration.credentials as any, integration.config ?? {})
        : await connector.syncIncremental(
            integration.credentials as any,
            integration.config ?? {},
            integration.lastSyncAt ?? undefined
          );

      await this.prisma.integration.update({
        where: { id: integrationId },
        data: { lastSyncAt: new Date(), status: IntegrationStatus.ACTIVE },
      });

      await this.prisma.integrationSyncLog.update({
        where: { id: syncLog.id },
        data: {
          status: SyncStatus.COMPLETED,
          completedAt: new Date(),
          recordsProcessed: result.recordsProcessed,
          recordsCreated: result.recordsCreated,
          recordsUpdated: result.recordsUpdated,
          recordsFailed: result.recordsFailed,
          errorMessage: result.errorMessage ?? null,
          errorDetails: result.errorDetails ?? null,
        },
      });

      this.logger.log(
        `Sincronizacao ${isInitial ? 'inicial' : 'incremental'} concluida para integracao ${integrationId}: ${result.recordsProcessed} processados`
      );
      return result;
    } catch (err: any) {
      attempts++;
      this.logger.error(`Falha na sincronizacao da integracao ${integrationId}: ${err.message}`);

      // Retry com backoff
      if (attempts < maxAttempts) {
        await connector.handleFailure(err, attempts);
        // Tentativa simplificada: retorna erro para o cliente tentar novamente
      }

      await this.prisma.integration.update({
        where: { id: integrationId },
        data: { status: IntegrationStatus.ERROR },
      });

      await this.prisma.integrationSyncLog.update({
        where: { id: syncLog.id },
        data: {
          status: SyncStatus.FAILED,
          completedAt: new Date(),
          errorMessage: err.message,
        },
      });

      throw new BadRequestException(`Falha na sincronizacao: ${err.message}`);
    }
  }

  async getSyncLogs(userId: string, integrationId?: string, limit = 20) {
    return this.prisma.integrationSyncLog.findMany({
      where: integrationId
        ? { integrationId, integration: { userId } }
        : { integration: { userId } },
      take: limit,
      orderBy: { createdAt: 'desc' },
      include: { integration: { select: { id: true, type: true, name: true } } },
    });
  }

  async checkStatus(userId: string, integrationId: string) {
    const integration = await this.prisma.integration.findFirst({
      where: { id: integrationId, userId },
      include: { credentials: true },
    });
    if (!integration || !integration.credentials) {
      return { connected: false, error: 'Credenciais nao configuradas' };
    }

    const connector = this.getConnector(integration.type);
    return connector.getStatus(integration.credentials as any);
  }
}
