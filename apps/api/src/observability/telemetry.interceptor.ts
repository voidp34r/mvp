/**
 * Interceptor de telemetria para requisicoes HTTP (Fase 6).
 * Registra duracao, status code e contador de requisicoes por endpoint.
 */
import { CallHandler, ExecutionContext, Injectable, NestInterceptor } from '@nestjs/common';
import { Observable, tap } from 'rxjs';
import { MetricsService } from './metrics.service';
import { LoggerService } from './logger.service';

@Injectable()
export class TelemetryInterceptor implements NestInterceptor {
  constructor(
    private readonly metrics: MetricsService,
    private readonly log: LoggerService
  ) {}

  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const request = context.switchToHttp().getRequest();
    const method = request.method;
    const url = request.url;
    const start = Date.now();

    return next.handle().pipe(
      tap({
        next: () => {
          const duration = Date.now() - start;
          this.metrics.increment('http_requests_total', { method, route: url });
          this.metrics.observe('http_request_duration_ms', duration, { method, route: url });
          this.log.log(
            'HTTP ' + method + ' ' + url + ' - ' + duration + 'ms',
            'TelemetryInterceptor'
          );
        },
        error: (err: any) => {
          this.metrics.increment('http_requests_errors_total', {
            method,
            route: url,
            status: err.status ?? 500,
          });
          this.log.error(
            'HTTP ' + method + ' ' + url + ' - ' + err.message,
            err.stack,
            'TelemetryInterceptor'
          );
        },
      })
    );
  }
}
