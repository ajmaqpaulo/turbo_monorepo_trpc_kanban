import { z } from 'zod';
/**
 * Zod-validated env loader. The app refuses to start if anything is missing
 * or the wrong shape — the alternative is mysterious runtime failures hours
 * after deploy, which is the WORST kind of bug.
 */
declare const Env: z.ZodObject<{
    NODE_ENV: z.ZodDefault<z.ZodEnum<["development", "production", "test"]>>;
    PORT: z.ZodDefault<z.ZodNumber>;
    DATABASE_URL: z.ZodDefault<z.ZodString>;
    SHUTDOWN_TIMEOUT_MS: z.ZodDefault<z.ZodNumber>;
}, "strip", z.ZodTypeAny, {
    NODE_ENV: "development" | "production" | "test";
    PORT: number;
    DATABASE_URL: string;
    SHUTDOWN_TIMEOUT_MS: number;
}, {
    NODE_ENV?: "development" | "production" | "test" | undefined;
    PORT?: number | undefined;
    DATABASE_URL?: string | undefined;
    SHUTDOWN_TIMEOUT_MS?: number | undefined;
}>;
export type Env = z.infer<typeof Env>;
export declare const env: Env;
export {};
