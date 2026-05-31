import { NodePgDatabase } from 'drizzle-orm/node-postgres';
import * as schema from './schema';
export type Db = NodePgDatabase<typeof schema>;
export declare function getDb(): Db;
export declare function closeDb(): Promise<void>;
export declare function pingDb(): Promise<boolean>;
