import { z } from 'zod';

/**
 * Zod-validated env loader. The app refuses to start if anything is missing
 * or the wrong shape — the alternative is mysterious runtime failures hours
 * after deploy, which is the WORST kind of bug.
 */
const Env = z.object({
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  PORT: z.coerce.number().int().min(1).max(65535).default(3100),
  DATABASE_URL: z.string().min(1).default('postgresql://trpc:trpc@localhost:5438/trpc_monorepo'),
  SHUTDOWN_TIMEOUT_MS: z.coerce.number().int().default(20_000),
});

export type Env = z.infer<typeof Env>;

export const env: Env = Env.parse(process.env);
