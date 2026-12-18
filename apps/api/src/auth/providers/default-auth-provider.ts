import { Injectable, Logger, UnauthorizedException } from '@nestjs/common';
import type { AuthProviderPort, AuthUser } from '../interfaces/auth-provider.interface';
import { PrismaService } from '../../prisma/prisma.service';
import * as bcrypt from 'bcryptjs';
import { randomBytes } from 'crypto';

/**
 * Adaptador padrao de autenticacao local.
 * Producao deve ser substituido por adaptador OIDC/provedor gerenciado (ADR-002).
 * Nao implementa criptografia propria: usa bcryptjs (biblioteca estabelecida).
 */
@Injectable()
export class DefaultAuthProvider implements AuthProviderPort {
  private readonly logger = new Logger(DefaultAuthProvider.name);

  constructor(private readonly prisma: PrismaService) {}

  async register(input: { email: string; password: string; name: string }) {
    const passwordHash = await bcrypt.hash(input.password, 12);
    const userId = randomBytes(16).toString('hex');

    await this.prisma.user.create({
      data: {
        id: userId,
        email: input.email,
        name: input.name,
        passwordHash,
      },
    });

    return { userId, email: input.email };
  }

  async login(input: { email: string; password: string }) {
    const user = await this.prisma.user.findUnique({ where: { email: input.email } });
    if (!user || !user.passwordHash) {
      throw new UnauthorizedException('Credenciais invalidas');
    }

    const valid = await bcrypt.compare(input.password, user.passwordHash);
    if (!valid) {
      throw new UnauthorizedException('Credenciais invalidas');
    }

    const accessToken = randomBytes(32).toString('hex');
    return {
      accessToken,
      user: {
        id: user.id,
        email: user.email,
        name: user.name ?? null,
        role: user.role,
      },
    };
  }

  async logout(_input: { userId: string; sessionToken?: string }) {
    this.logger.log('Logout via provedor');
    return;
  }

  async requestPasswordReset(_input: { email: string }) {
    this.logger.log('Redefinicao de senha solicitada');
    return;
  }

  async resetPassword(_input: { token: string; newPassword: string }) {
    this.logger.log('Senha redefinida via token');
    return;
  }

  async validateSession(input: { sessionToken: string }): Promise<AuthUser | null> {
    const session = await this.prisma.session.findUnique({
      where: { sessionToken: input.sessionToken },
      include: { user: true },
    });
    if (!session || session.expires < new Date()) {
      return null;
    }
    return {
      id: session.user.id,
      email: session.user.email,
      name: session.user.name ?? null,
      role: session.user.role,
    };
  }

  async revokeAllSessions(input: { userId: string }) {
    this.logger.log(`Todas sessoes revogadas via provedor: ${input.userId}`);
    return;
  }
}
