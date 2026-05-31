import { Module, NestModule, MiddlewareConsumer } from '@nestjs/common';
import { LoggerModule } from 'nestjs-pino';

import { DbModule } from './db/db.module';
import { TrpcController } from './interfaces/http/trpc.controller';
import { HealthController } from './interfaces/http/health.controller';
import { MetricsController } from './interfaces/http/metrics.controller';
import { CorrelationMiddleware } from './interfaces/http/middleware/correlation.middleware';

@Module({
  imports: [
    DbModule,
    LoggerModule.forRoot({
      pinoHttp: {
        autoLogging: true,
        customProps: (req) => ({ requestId: (req as { requestId?: string }).requestId }),
      },
    }),
  ],
  controllers: [TrpcController, HealthController, MetricsController],
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer): void {
    consumer.apply(CorrelationMiddleware).forRoutes('*');
  }
}
