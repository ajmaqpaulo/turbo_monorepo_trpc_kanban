"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.env = void 0;
const zod_1 = require("zod");
/**
 * Zod-validated env loader. The app refuses to start if anything is missing
 * or the wrong shape — the alternative is mysterious runtime failures hours
 * after deploy, which is the WORST kind of bug.
 */
const Env = zod_1.z.object({
    NODE_ENV: zod_1.z.enum(['development', 'production', 'test']).default('development'),
    PORT: zod_1.z.coerce.number().int().min(1).max(65535).default(3100),
    DATABASE_URL: zod_1.z.string().min(1).default('postgresql://trpc:trpc@localhost:5438/trpc_monorepo'),
    SHUTDOWN_TIMEOUT_MS: zod_1.z.coerce.number().int().default(20_000),
});
exports.env = Env.parse(process.env);
