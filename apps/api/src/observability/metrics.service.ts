/**
 * Coleta de metricas (Fase 6 - Observabilidade).
 * Contadores e histogramas em memoria para requisicoes HTTP, erros e uso de IA.
 */
import { Injectable } from '@nestjs/common';

@Injectable()
export class MetricsService {
  private counters = new Map<string, number>();
  private histograms = new Map<string, number[]>();

  increment(name: string, labels?: Record<string, string>) {
    const key = this.metricKey(name, labels);
    this.counters.set(key, (this.counters.get(key) || 0) + 1);
  }

  observe(name: string, value: number, labels?: Record<string, string>) {
    const key = this.metricKey(name, labels);
    const bucket = this.histograms.get(key) || [];
    bucket.push(value);
    this.histograms.set(key, bucket.slice(-1000));
  }

  getCounter(name: string, labels?: Record<string, string>): number {
    return this.counters.get(this.metricKey(name, labels)) || 0;
  }

  getHistogram(
    name: string,
    labels?: Record<string, string>
  ): { count: number; sum: number; avg: number; max: number; min: number } {
    const bucket = this.histograms.get(this.metricKey(name, labels)) || [];
    if (bucket.length === 0) {
      return { count: 0, sum: 0, avg: 0, max: 0, min: 0 };
    }
    const sum = bucket.reduce((a, b) => a + b, 0);
    return {
      count: bucket.length,
      sum,
      avg: sum / bucket.length,
      max: Math.max(...bucket),
      min: Math.min(...bucket),
    };
  }

  getAllCounters(): Record<string, number> {
    return Object.fromEntries(this.counters);
  }

  private metricKey(name: string, labels?: Record<string, string>): string {
    if (!labels) return name;
    const labelStr = Object.entries(labels)
      .map(([k, v]) => k + '=' + v)
      .join(',');
    return name + '{' + labelStr + '}';
  }
}
