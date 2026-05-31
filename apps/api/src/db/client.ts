import { Pool } from 'pg';
import { drizzle, NodePgDatabase } from 'drizzle-orm/node-postgres';

import { env } from '../config/env';
import * as schema from './schema';

export type Db = NodePgDatabase<typeof schema>;

let pool: Pool | null = null;
let db: Db | null = null;

export function getDb(): Db {
  if (!db) {
    pool = new Pool({
      connectionString: env.DATABASE_URL,
      max: 10,
      idleTimeoutMillis: 30_000,
    });
    db = drizzle(pool, { schema });
  }
  return db;
}

export async function closeDb(): Promise<void> {
  if (pool) {
    await pool.end();
    pool = null;
    db = null;
  }
}

export async function pingDb(): Promise<boolean> {
  try {
    const conn = await (pool ?? (getDb(), pool!)).connect();
    try { await conn.query('SELECT 1'); }
    finally { conn.release(); }
    return true;
  } catch { return false; }
}
