import { Module } from '@nestjs/common';
import { ObservabilityService } from './observability.service';
import { LoggerService } from './logger.service';
import { MetricsService } from './metrics.service';
import { TelemetryInterceptor } from './telemetry.interceptor';

@Module({
  providers: [ObservabilityService, LoggerService, MetricsService, TelemetryInterceptor],
  exports: [ObservabilityService, LoggerService, MetricsService],
})
export class ObservabilityModule {}
