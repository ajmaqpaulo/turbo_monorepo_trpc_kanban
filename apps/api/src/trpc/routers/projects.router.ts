import { TRPCError } from '@trpc/server';
import { and, eq, isNull } from 'drizzle-orm';
import {
  CreateProjectInput,
  ListProjectsInput,
  Project,
  ProjectById,
} from '@portfolio/shared';

import { protectedProcedure, router } from '../trpc';
import { projects } from '../../db/schema';

function toDto(row: typeof projects.$inferSelect): Project {
  return Project.parse({
    id: row.id,
    name: row.name,
    ownerId: row.ownerId,
    archivedAt: row.archivedAt ? row.archivedAt.toISOString() : null,
    createdAt: row.createdAt.toISOString(),
  });
}

export const projectsRouter = router({
  list: protectedProcedure.input(ListProjectsInput.optional()).query(async ({ ctx, input }) => {
    const includeArchived = input?.includeArchived ?? false;
    const where = includeArchived
      ? eq(projects.ownerId, ctx.currentUserId)
      : and(eq(projects.ownerId, ctx.currentUserId), isNull(projects.archivedAt));
    const rows = await ctx.db.select().from(projects).where(where);
    return rows.map(toDto);
  }),

  byId: protectedProcedure.input(ProjectById).query(async ({ ctx, input }) => {
    const rows = await ctx.db.select().from(projects).where(eq(projects.id, input.id)).limit(1);
    if (rows.length === 0) throw new TRPCError({ code: 'NOT_FOUND', message: 'Project not found' });
    if (rows[0].ownerId !== ctx.currentUserId) throw new TRPCError({ code: 'FORBIDDEN', message: 'Not owner' });
    return toDto(rows[0]);
  }),

  create: protectedProcedure.input(CreateProjectInput).mutation(async ({ ctx, input }) => {
    const inserted = await ctx.db
      .insert(projects)
      .values({ name: input.name, ownerId: ctx.currentUserId })
      .returning();
    return toDto(inserted[0]);
  }),

  archive: protectedProcedure.input(ProjectById).mutation(async ({ ctx, input }) => {
    const updated = await ctx.db
      .update(projects)
      .set({ archivedAt: new Date() })
      .where(and(eq(projects.id, input.id), eq(projects.ownerId, ctx.currentUserId)))
      .returning();
    if (updated.length === 0) throw new TRPCError({ code: 'NOT_FOUND', message: 'Project not found' });
    return toDto(updated[0]);
  }),

  unarchive: protectedProcedure.input(ProjectById).mutation(async ({ ctx, input }) => {
    const updated = await ctx.db
      .update(projects)
      .set({ archivedAt: null })
      .where(and(eq(projects.id, input.id), eq(projects.ownerId, ctx.currentUserId)))
      .returning();
    if (updated.length === 0) throw new TRPCError({ code: 'NOT_FOUND', message: 'Project not found' });
    return toDto(updated[0]);
  }),
});
