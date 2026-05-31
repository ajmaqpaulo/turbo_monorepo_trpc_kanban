'use client';

import { createTRPCReact, httpBatchLink } from '@trpc/react-query';
import type { AppRouter } from '@portfolio/shared';

/**
 * Typed tRPC React client. `AppRouter` comes from `@portfolio/shared`
 * which re-exports it as a type — there is zero runtime coupling between
 * this app and the backend implementation, only types.
 */
export const trpc = createTRPCReact<AppRouter>();

export function trpcClient() {
  return trpc.createClient({
    links: [
      httpBatchLink({
        url: '/trpc',
        headers: () => ({
          // Demo "auth": the backend reads x-user-id from the request to
          // populate ctx.currentUserId. Replace with a real Bearer in prod.
          'x-user-id': '00000000-0000-0000-0000-000000000001',
        }),
      }),
    ],
  });
}
