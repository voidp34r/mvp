/**
 * Logger estruturado em JSON (ADR-005 / Fase 6).
 * Saida em JSON para facilitar ingestao por sistemas de observabilidade.
 */
import { Injectable, LoggerService as NestLoggerService } from '@nestjs/common';

type LogEntry = {
  level: string;
  message: string;
  timestamp: string;
  context?: string;
  traceId?: string;
  spanId?: string;
  [key: string]: any;
};

@Injectable()
export class LoggerService implements NestLoggerService {
  private context?: string;

  setContext(context: string) {
    this.context = context;
  }

  private write(entry: LogEntry) {
    console.log(JSON.stringify(entry));
  }

  log(message: any, context?: string) {
    this.write(this.buildEntry('log', message, context));
  }

  error(message: any, trace?: string, context?: string) {
    this.write(this.buildEntry('error', message, context, trace));
  }

  warn(message: any, context?: string) {
    this.write(this.buildEntry('warn', message, context));
  }

  debug(message: any, context?: string) {
    this.write(this.buildEntry('debug', message, context));
  }

  verbose(message: any, context?: string) {
    this.write(this.buildEntry('verbose', message, context));
  }

  private buildEntry(level: string, message: any, context?: string, trace?: string): LogEntry {
    return {
      level,
      message: typeof message === 'string' ? message : JSON.stringify(message),
      timestamp: new Date().toISOString(),
      context: context || this.context,
      ...(trace ? { trace } : {}),
    };
  }
}
