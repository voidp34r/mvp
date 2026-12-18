/**
 * Porta do conector de integracao (ADR-003).
 * Cada conector implementa essa interface comum.
 * Integracao de leitura primeiro no MVP.
 */

export interface SyncResult {
  recordsProcessed: number;
  recordsCreated: number;
  recordsUpdated: number;
  recordsFailed: number;
  errorMessage?: string;
  errorDetails?: any;
}

export interface IntegrationCredential {
  id: string;
  accessToken: string;
  refreshToken?: string | null;
  tokenExpiresAt?: Date | null;
  scope?: string | null;
}

export interface IntegrationConnectorPort {
  /** Tipo do conector (ex: github, email, calendar) */
  readonly type: string;

  /** Autentica o conector com as credenciais fornecidas */
  authenticate(credentials: IntegrationCredential): Promise<boolean>;

  /** Sincronizacao inicial (full sync) */
  syncInitial(credentials: IntegrationCredential, config: any): Promise<SyncResult>;

  /** Sincronizacao incremental (apenas mudancas desde ultima sincronizacao) */
  syncIncremental(
    credentials: IntegrationCredential,
    config: any,
    lastSyncAt?: Date
  ): Promise<SyncResult>;

  /** Tratamento de falha com retry/backoff */
  handleFailure(error: any, attempt: number): Promise<void>;

  /** Revoga o acesso do conector */
  revokeAccess(credentials: IntegrationCredential): Promise<void>;

  /** Reconciliacao de dados - prevenção de duplicidade */
  reconcile(credentials: IntegrationCredential, config: any): Promise<SyncResult>;

  /** Status atual da integracao */
  getStatus(credentials: IntegrationCredential): Promise<{ connected: boolean; error?: string }>;
}
