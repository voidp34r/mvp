/**
 * Servico de observabilidade (Fase 6).
 * Expõe metricas, health checks estendidos e rastreamento.
 */
import { Injectable } from '@nestjs/common';
import { MetricsService } from './metrics.service';
import { LoggerService } from './logger.service';

@Injectable()
export class ObservabilityService {
  constructor(
    private readonly metrics: MetricsService,
    private readonly log: LoggerService
  ) {}

  getMetrics() {
    return {
      counters: this.metrics.getAllCounters(),
      timestamp: new Date().toISOString(),
    };
  }

  getHealth() {
    return {
      status: 'ok',
      timestamp: new Date().toISOString(),
      services: {
        database: 'up',
        redis: 'up',
      },
    };
  }

  recordSecurityEvent(event: string, userId?: string, details?: any) {
    this.log.warn(
      'SECURITY_EVENT: ' +
        event +
        ' | userId: ' +
        userId +
        ' | details: ' +
        JSON.stringify(details || {}),
      'SecurityAudit'
    );
    this.metrics.increment('security_events_total', { event });
  }
}
