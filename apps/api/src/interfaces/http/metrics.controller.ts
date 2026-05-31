import { Controller, Get, Header } from '@nestjs/common';
import { Counter, Histogram, Registry, collectDefaultMetrics } from 'prom-client';

const registry = new Registry();
collectDefaultMetrics({ register: registry, prefix: 'trpc_demo_' });

export const trpcCalls = new Counter({
  name: 'trpc_demo_calls_total',
  help: 'tRPC procedure calls',
  labelNames: ['procedure', 'type', 'status'] as const,
  registers: [registry],
});

export const trpcDuration = new Histogram({
  name: 'trpc_demo_call_seconds',
  help: 'tRPC call duration in seconds',
  labelNames: ['procedure', 'type'] as const,
  buckets: [0.001, 0.005, 0.01, 0.025, 0.05, 0.1, 0.25, 1],
  registers: [registry],
});

@Controller()
export class MetricsController {
  @Get('metrics')
  @Header('Content-Type', registry.contentType)
  async metrics(): Promise<string> {
    return registry.metrics();
  }
}
