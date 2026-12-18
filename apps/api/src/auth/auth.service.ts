import {
  Injectable,
  Logger,
  UnauthorizedException,
  ConflictException,
  Inject,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import type { AuthProviderPort } from './interfaces/auth-provider.interface';
import { Role } from '@command-center/shared';

const AUTH_PROVIDER = 'AUTH_PROVIDER';

@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);

  constructor(
    private readonly prisma: PrismaService,
    @Inject(AUTH_PROVIDER) private readonly authProvider: AuthProviderPort
  ) {}

  async register(input: { email: string; password: string; name: string }) {
    const existing = await (this.prisma as any).user.findUnique({ where: { email: input.email } });
    if (existing) {
      throw new ConflictException('E-mail ja cadastrado');
    }

    const result = await this.authProvider.register(input);

    const user = await (this.prisma as any).user.create({
      data: {
        id: result.userId,
        email: result.email,
        name: input.name,
        role: Role.USER,
      },
    });

    await (this.prisma as any).authAuditLog.create({
      data: { userId: user.id, action: 'register' },
    });

    this.logger.log(`Usuario registrado: ${user.id}`);
    return { userId: user.id, email: user.email, role: user.role };
  }

  async login(input: { email: string; password: string }) {
    const result = await this.authProvider.login(input);

    const sessionToken = result.accessToken;
    const expires = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);

    await (this.prisma as any).session.create({
      data: {
        sessionToken,
        userId: result.user.id,
        expires,
      },
    });

    await (this.prisma as any).authAuditLog.create({
      data: { userId: result.user.id, action: 'login' },
    });

    this.logger.log(`Login: ${result.user.id}`);
    return {
      accessToken: result.accessToken,
      user: result.user,
    };
  }

  async getUserIdFromSession(sessionToken: string): Promise<string | null> {
    const session = await (this.prisma as any).session.findUnique({
      where: { sessionToken },
    });
    if (!session || session.expires < new Date()) {
      return null;
    }
    return session.userId;
  }

  async logout(input: { userId: string; sessionToken?: string }) {
    if (input.sessionToken) {
      await (this.prisma as any).session.deleteMany({
        where: { sessionToken: input.sessionToken },
      });
    }
    await this.authProvider.logout({ userId: input.userId, sessionToken: input.sessionToken });
    await (this.prisma as any).authAuditLog.create({
      data: { userId: input.userId, action: 'logout' },
    });
    this.logger.log(`Logout: ${input.userId}`);
    return { success: true };
  }

  async revokeAllSessions(input: { userId: string }) {
    await (this.prisma as any).session.deleteMany({ where: { userId: input.userId } });
    await this.authProvider.revokeAllSessions({ userId: input.userId });
    await (this.prisma as any).authAuditLog.create({
      data: { userId: input.userId, action: 'revoke_all_sessions' },
    });
    this.logger.log(`Todas as sessoes revogadas: ${input.userId}`);
    return { success: true };
  }

  async me(sessionToken: string) {
    const userId = await this.getUserIdFromSession(sessionToken);
    if (!userId) {
      throw new UnauthorizedException('Sessao invalida ou expirada');
    }

    const user = await this.authProvider.validateSession({ sessionToken });
    if (!user) {
      throw new UnauthorizedException('Sessao invalida');
    }

    return { user };
  }

  async requestPasswordReset(input: { email: string }) {
    const user = await (this.prisma as any).user.findUnique({ where: { email: input.email } });
    if (!user) {
      return { success: true };
    }
    await this.authProvider.requestPasswordReset(input);
    await (this.prisma as any).authAuditLog.create({
      data: { userId: user.id, action: 'password_reset_request' },
    });
    this.logger.log(`Solicitacao de redefinicao de senha: ${user.id}`);
    return { success: true };
  }

  async resetPassword(input: { token: string; newPassword: string }) {
    await this.authProvider.resetPassword(input);
    await (this.prisma as any).authAuditLog.create({ data: { action: 'password_reset' } });
    this.logger.log('Senha redefinida com sucesso');
    return { success: true };
  }

  async getAuditLogs(userId?: string, limit = 50) {
    return (this.prisma as any).authAuditLog.findMany({
      where: userId ? { userId } : {},
      take: limit,
      orderBy: { createdAt: 'desc' },
      include: { user: { select: { id: true, email: true, name: true } } },
    });
  }
}

export { AUTH_PROVIDER };
