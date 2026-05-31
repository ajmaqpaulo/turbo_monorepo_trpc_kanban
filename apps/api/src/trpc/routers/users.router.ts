import { TRPCError } from '@trpc/server';
import { eq } from 'drizzle-orm';
import { ListUsersInput, User } from '@portfolio/shared';

import { procedure, protectedProcedure, router } from '../trpc';
import { users } from '../../db/schema';

export const usersRouter = router({
  me: protectedProcedure.query(async ({ ctx }) => {
    const found = await ctx.db.select().from(users).where(eq(users.id, ctx.currentUserId)).limit(1);
    if (found.length === 0) throw new TRPCError({ code: 'NOT_FOUND', message: 'Current user not found' });
    const u = found[0];
    return User.parse({
      id: u.id,
      email: u.email,
      displayName: u.displayName,
      createdAt: u.createdAt.toISOString(),
    });
  }),

  list: procedure.input(ListUsersInput).query(async ({ ctx, input }) => {
    const rows = await ctx.db.select().from(users).limit(input.limit);
    return rows.map((u) =>
      User.parse({
        id: u.id,
        email: u.email,
        displayName: u.displayName,
        createdAt: u.createdAt.toISOString(),
      }),
    );
  }),
});
