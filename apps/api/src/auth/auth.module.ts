import { Module } from '@nestjs/common';
import { PrismaModule } from '../prisma/prisma.module';
import { AuthService, AUTH_PROVIDER } from './auth.service';
import { AuthController } from './auth.controller';
import { DefaultAuthProvider } from './providers/default-auth-provider';

@Module({
  imports: [PrismaModule],
  providers: [AuthService, { provide: AUTH_PROVIDER, useClass: DefaultAuthProvider }],
  controllers: [AuthController],
})
export class AuthModule {}
