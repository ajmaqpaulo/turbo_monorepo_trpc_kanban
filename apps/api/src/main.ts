import 'reflect-metadata';
import { NestFactory } from '@nestjs/core';
import { Logger } from '@nestjs/common';
import helmet from 'helmet';

import { AppModule } from './app.module';
import { printBanner } from './banner';
import { env } from './config/env';
import { closeDb } from './db/client';

async function bootstrap(): Promise<void> {
  printBanner('10 . trpc-monorepo . NestJS + tRPC . Drizzle . Postgres . end-to-end type safety');

  const app = await NestFactory.create(AppModule);
  app.use(helmet({ contentSecurityPolicy: false }));
  app.enableCors({ origin: true, credentials: true, exposedHeaders: ['X-Request-Id'] });
  app.enableShutdownHooks();

  await app.listen(env.PORT);
  new Logger('Bootstrap').log(`API on :${env.PORT} - tRPC at /trpc`);

  const stop = async (sig: string) => {
    new Logger('Shutdown').log(`Signal ${sig} received`);
    try { await app.close(); } catch {}
    try { await closeDb(); } catch {}
    process.exit(0);
  };
  process.on('SIGTERM', () => void stop('SIGTERM'));
  process.on('SIGINT', () => void stop('SIGINT'));
}

bootstrap().catch((err) => { console.error(err); process.exit(1); });
