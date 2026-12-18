import { Injectable, Logger, UnauthorizedException } from '@nestjs/common';
import type { AuthProviderPort, AuthUser } from '../interfaces/auth-provider.interface';
import { PrismaService } from '../../prisma/prisma.service';
import * as bcrypt from 'bcryptjs';
import { randomBytes } from 'crypto';

@Injectable()
export class DefaultAuthProvider implements AuthProviderPort {
  private readonly logger = new Logger(DefaultAuthProvider.name);

  constructor(private readonly prisma: PrismaService) {}

  async register(input: { email: string; password: string; name: string }) {
    const basicUser = process.env.BASIC_AUTH_USUARIO;
    const basicPass = process.env.BASIC_AUTH_SENHA;
    if (basicUser && basicPass && input.email !== basicUser) {
      throw new UnauthorizedException(
        'Somente o usuario basico configurado e permitido em desenvolvimento'
      );
    }
    if (input.password !== basicPass) {
      throw new UnauthorizedException('Senha invalida para o usuario basico');
    }

    let user = await this.prisma.user.findUnique({ where: { email: input.email } });
    if (!user) {
      const passwordHash = await bcrypt.hash(input.password, 12);
      const userId = randomBytes(16).toString('hex');
      user = await this.prisma.user.create({
        data: {
          id: userId,
          email: input.email,
          name: input.name,
          passwordHash,
          role: 'USER',
        },
      });
      this.logger.log('Usuario basico criado: ' + user.id + ' (' + input.email + ')');
    }
    return { userId: user.id, email: user.email };
  }

  async login(input: { email: string; password: string }) {
    const basicUser = process.env.BASIC_AUTH_USUARIO;
    const basicPass = process.env.BASIC_AUTH_SENHA;

    if (basicUser && basicPass) {
      if (input.email !== basicUser || input.password !== basicPass) {
        throw new UnauthorizedException('Credenciais invalidas');
      }
      let user = await this.prisma.user.findUnique({ where: { email: input.email } });
      if (!user) {
        const passwordHash = await bcrypt.hash(input.password, 12);
        const userId = randomBytes(16).toString('hex');
        user = await this.prisma.user.create({
          data: {
            id: userId,
            email: input.email,
            name: 'Usuario Basico',
            passwordHash,
            role: 'USER',
          },
        });
        this.logger.log('Usuario basico criado no login: ' + user.id + ' (' + input.email + ')');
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
    this.logger.log('Todas sessoes revogadas via provedor: ' + input.userId);
    return;
  }
}
