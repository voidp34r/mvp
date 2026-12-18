import { CallHandler, ExecutionContext, Injectable, Logger, NestInterceptor } from '@nestjs/common';
import { tap } from 'rxjs/operators';

@Injectable()
export class AuditInterceptor implements NestInterceptor {
  private readonly logger = new Logger(AuditInterceptor.name);

  intercept(context: ExecutionContext, next: CallHandler) {
    const request = context.switchToHttp().getRequest();
    const method = request.method;
    const url = request.url;
    const ip = request.ip || request.socket?.remoteAddress || 'unknown';
    const now = Date.now();

    return next.handle().pipe(
      tap({
        next: () => {
          const ms = Date.now() - now;
          this.logger.log(`${method} ${url} - ${ip} - ${ms}ms`);
        },
        error: (err: any) => {
          const ms = Date.now() - now;
          this.logger.error(`${method} ${url} - ${ip} - ${ms}ms - ${err?.message || err}`);
        },
      })
    );
  }
}
