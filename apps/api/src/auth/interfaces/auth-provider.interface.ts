/**
 * Porta de autenticacao (ADR-002).
 * Implementacao concreta fica por tras de um adaptador (provedor gerenciado/OIDC).
 * A aplicacao nao implementa criptografia nem protocolos de auth manualmente.
 */
export interface AuthProviderPort {
  /** Registra um novo usuario com senha (hash delegado ao provedor/adaptador) */
  register(input: {
    email: string;
    password: string;
    name: string;
  }): Promise<{ userId: string; email: string }>;

  /** Autentica usuario com email/senha e retorna um token de sessao */
  login(input: {
    email: string;
    password: string;
  }): Promise<{ accessToken: string; user: AuthUser }>;

  /** Encerra a sessao do usuario (invalida token) */
  logout(input: { userId: string; sessionToken?: string }): Promise<void>;

  /** Gera token de redefinicao de senha e envia e-mail (delegado ao provedor) */
  requestPasswordReset(input: { email: string }): Promise<void>;

  /** Redefine senha usando token valido */
  resetPassword(input: { token: string; newPassword: string }): Promise<void>;

  /** Verifica se um token de sessao esta valido */
  validateSession(input: { sessionToken: string }): Promise<AuthUser | null>;

  /** Revoga todas as sessoes ativas de um usuario */
  revokeAllSessions(input: { userId: string }): Promise<void>;
}

export interface AuthUser {
  id: string;
  email: string;
  name: string | null;
  role: string;
}
