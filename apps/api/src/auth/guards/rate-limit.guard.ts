import { CanActivate, ExecutionContext, Injectable, Logger } from '@nestjs/common';
import { Observable } from 'rxjs';

/**
 * Rate limiting simples para endpoint de login (protecao contra forca bruta).
 * Producao deve usar Redis + store distribuida (ADR-002 / ADR-005).
 */
@Injectable()
export class RateLimitGuard implements CanActivate {
  private readonly logger = new Logger(RateLimitGuard.name);
  private readonly attempts = new Map<string, { count: number; firstAttempt: number }>();
  private readonly MAX_ATTEMPTS = 5;
  private readonly WINDOW_MS = 15 * 60 * 1000; // 15 minutos

  canActivate(context: ExecutionContext): boolean | Promise<boolean> | Observable<boolean> {
    const request = context.switchToHttp().getRequest();
    const email = request.body?.email;
    const ip = request.ip || request.socket?.remoteAddress || 'unknown';
    const key = `${ip}:${email}`;

    const now = Date.now();
    const record = this.attempts.get(key);

    if (!record || now - record.firstAttempt > this.WINDOW_MS) {
      this.attempts.set(key, { count: 1, firstAttempt: now });
      return true;
    }

    if (record.count >= this.MAX_ATTEMPTS) {
      this.logger.warn(`Rate limit excedido para ${key} (${record.count} tentativas)`);
      return false;
    }

    record.count++;
    return true;
  }
}
