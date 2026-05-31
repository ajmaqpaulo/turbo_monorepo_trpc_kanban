/**
 * Public surface of `@portfolio/shared`. The (future) Next.js app imports
 * Zod schemas (for forms) and the `AppRouter` TYPE (for type-safe client
 * calls) from here — no runtime code crosses the package boundary, just
 * shapes and types.
 */
export * from './schemas/common.schema';
export * from './schemas/user.schema';
export * from './schemas/project.schema';
export * from './schemas/task.schema';
export type { AppRouter } from './types/router-type';
