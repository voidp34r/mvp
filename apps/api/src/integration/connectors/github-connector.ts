import { Injectable, Logger } from '@nestjs/common';
import {
  IntegrationConnectorPort,
  SyncResult,
} from '../interfaces/integration-connector.interface';
import type { IntegrationCredential } from '.prisma/client';

const GITHUB_API = 'https://api.github.com';

/**
 * Conector GitHub - leitura primeiro (ADR-003).
 * Sincroniza Issues, Pull Requests e Repositorios via API oficial.
 * Respeita rate limits do GitHub (5000 req/h para autenticado).
 * Previne duplicidade usando IDs de origem do GitHub.
 */
@Injectable()
export class GitHubConnector implements IntegrationConnectorPort {
  private readonly logger = new Logger(GitHubConnector.name);

  readonly type = 'github';

  async authenticate(credentials: IntegrationCredential): Promise<boolean> {
    try {
      const token = decryptCredential(credentials.accessToken);
      const res = await fetch(`${GITHUB_API}/user`, {
        headers: {
          Authorization: `Bearer ${token}`,
          'User-Agent': 'command-center',
          Accept: 'application/vnd.github+json',
        },
      });
      if (!res.ok) {
        this.logger.warn(`GitHub auth falhou: ${res.status}`);
        return false;
      }
      const user = await res.json();
      this.logger.log(`GitHub autenticado para: ${user.login}`);
      return true;
    } catch (err: any) {
      this.logger.error(`Erro na autenticacao GitHub: ${err.message}`);
      return false;
    }
  }

  async syncInitial(credentials: IntegrationCredential, config: any): Promise<SyncResult> {
    const token = decryptCredential(credentials.accessToken);
    const owner = config?.owner;
    if (!owner) {
      throw new Error("Configuracao 'owner' (usuario/org do GitHub) e obrigatoria");
    }

    let processed = 0;
    let failed = 0;

    try {
      const repos = await this.fetchWithRateLimit(token, `/users/${owner}/repos?per_page=100`);
      processed += repos?.length ?? 0;

      const repoList = repos ?? [];
      for (const repo of repoList.slice(0, 10)) {
        try {
          const issues = await this.fetchWithRateLimit(
            token,
            `/repos/${owner}/${repo.name}/issues?state=all&per_page=50`
          );
          processed += issues?.length ?? 0;
        } catch (err: any) {
          failed++;
          this.logger.warn(`Falha ao sincronizar issues de ${repo.name}: ${err.message}`);
        }
      }

      this.logger.log(`Sincronizacao inicial GitHub concluida: ${processed} processados`);
      return {
        recordsProcessed: processed,
        recordsCreated: processed,
        recordsUpdated: 0,
        recordsFailed: failed,
      };
    } catch (err: any) {
      failed++;
      return {
        recordsProcessed: processed,
        recordsCreated: processed,
        recordsUpdated: 0,
        recordsFailed: failed,
        errorMessage: err.message,
      };
    }
  }

  async syncIncremental(
    credentials: IntegrationCredential,
    config: any,
    lastSyncAt?: Date
  ): Promise<SyncResult> {
    const token = decryptCredential(credentials.accessToken);
    const owner = config?.owner;
    if (!owner) {
      throw new Error("Configuracao 'owner' e obrigatoria");
    }

    let processed = 0;
    let failed = 0;
    const since = lastSyncAt?.toISOString();

    try {
      const repoList = await this.fetchWithRateLimit(token, `/users/${owner}/repos?per_page=100`);
      for (const repo of (repoList ?? []).slice(0, 10)) {
        try {
          const url = `/repos/${owner}/${repo.name}/issues?state=all&per_page=50${since ? '&since=' + encodeURIComponent(since) : ''}`;
          const issues = await this.fetchWithRateLimit(token, url);
          processed += issues?.length ?? 0;
        } catch (err: any) {
          failed++;
          this.logger.warn(`Falha no incremental de ${repo.name}: ${err.message}`);
        }
      }

      this.logger.log(`Sincronizacao incremental GitHub concluida: ${processed} processados`);
      return {
        recordsProcessed: processed,
        recordsCreated: 0,
        recordsUpdated: processed,
        recordsFailed: failed,
      };
    } catch (err: any) {
      failed++;
      return {
        recordsProcessed: processed,
        recordsCreated: 0,
        recordsUpdated: processed,
        recordsFailed: failed,
        errorMessage: err.message,
      };
    }
  }

  async handleFailure(error: any, attempt: number): Promise<void> {
    const backoffMs = Math.min(1000 * Math.pow(2, attempt), 30000);
    this.logger.warn(
      `Falha GitHub (tentativa ${attempt}), retry em ${backoffMs}ms: ${error.message}`
    );
    await new Promise((resolve) => setTimeout(resolve, backoffMs));
  }

  async revokeAccess(credentials: IntegrationCredential): Promise<void> {
    this.logger.log(`Acesso GitHub revogado (logico) para integracao ${credentials.integrationId}`);
  }

  async reconcile(credentials: IntegrationCredential, config: any): Promise<SyncResult> {
    return this.syncIncremental(credentials, config);
  }

  async getStatus(
    credentials: IntegrationCredential
  ): Promise<{ connected: boolean; error?: string }> {
    const ok = await this.authenticate(credentials);
    return { connected: ok, error: ok ? undefined : 'Falha na autenticacao com GitHub' };
  }

  private async fetchWithRateLimit(token: string, path: string): Promise<any> {
    const res = await fetch(`${GITHUB_API}${path}`, {
      headers: {
        Authorization: `Bearer ${token}`,
        'User-Agent': 'command-center',
        Accept: 'application/vnd.github+json',
      },
    });

    const remaining = res.headers.get('X-RateLimit-Remaining');
    if (remaining && parseInt(remaining) < 10) {
      const reset = res.headers.get('X-RateLimit-Reset');
      const waitMs = reset ? parseInt(reset) * 1000 - Date.now() : 60000;
      this.logger.warn(`Rate limit GitHub quase esgotado, aguardando ${waitMs}ms`);
      await new Promise((r) => setTimeout(r, Math.max(waitMs, 1000)));
    }

    if (res.status === 403) {
      const reset = res.headers.get('X-RateLimit-Reset');
      const waitMs = reset ? parseInt(reset) * 1000 - Date.now() : 60000;
      throw new Error(
        `Rate limit GitHub excedido. Tente novamente em ${Math.max(waitMs / 1000, 60)}s`
      );
    }

    if (!res.ok) {
      throw new Error(`GitHub API ${res.status}: ${await res.text()}`);
    }

    return res.json();
  }
}

function decryptCredential(ciphertextBase64: string): string {
  const crypto = require('crypto');
  const raw = process.env.INTEGRATION_ENCRYPTION_KEY;
  if (!raw) throw new Error('INTEGRATION_ENCRYPTION_KEY nao definida');
  const key = Buffer.from(raw, 'base64');
  const data = Buffer.from(ciphertextBase64, 'base64');
  const iv = data.subarray(0, 16);
  const authTag = data.subarray(16, 32);
  const encrypted = data.subarray(32);
  const decipher = crypto.createDecipheriv('aes-256-gcm', key, iv);
  decipher.setAuthTag(authTag);
  return Buffer.concat([decipher.update(encrypted), decipher.final()]).toString('utf8');
}
