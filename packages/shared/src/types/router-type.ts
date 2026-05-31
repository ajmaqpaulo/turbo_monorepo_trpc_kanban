/**
 * The AppRouter TYPE. Re-exported from the API package via a relative path
 * import so the future Next.js client gets full type inference without
 * importing any runtime code from the server.
 *
 * Import chain:
 *   @portfolio/shared --(type-only)--> @portfolio/api/src/trpc/router#AppRouter
 *
 * In a deployed monorepo with proper TS project refs this works at compile
 * time. The path below uses a workspace-relative reference; pnpm will link
 * the packages so the import resolves.
 */
export type { AppRouter } from '../../../../apps/api/src/trpc/router';
