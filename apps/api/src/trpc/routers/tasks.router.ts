import { observable } from '@trpc/server/observable';
import { TRPCError } from '@trpc/server';
import { and, desc, eq } from 'drizzle-orm';
import { z } from 'zod';

import {
  AssignTaskInput,
  CreateTaskInput,
  DeleteTaskInput,
  ListTasksInput,
  Task,
  TaskActivityEvent,
  UpdateTaskStatusInput,
} from '@portfolio/shared';

import { procedure, protectedProcedure, router } from '../trpc';
import { tasks, projects } from '../../db/schema';
import { TaskActivityPublisher } from '../publisher.service';

// Module-level singleton so the same instance is shared between mutation
// handlers and the subscription. In production this would come through
// NestJS DI; for tRPC procedures we keep it process-local on purpose.
const publisher = new TaskActivityPublisher();
export const publisherSingleton = publisher;

function toDto(row: typeof tasks.$inferSelect): Task {
  return Task.parse({
    id: row.id,
    projectId: row.projectId,
    title: row.title,
    description: row.description,
    status: row.status,
    priority: row.priority,
    assigneeId: row.assigneeId,
    dueAt: row.dueAt ? row.dueAt.toISOString() : null,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  });
}

async function assertProjectAccessible(db: typeof tasks.$inferSelect, projectId: string, userId: string): Promise<void> {
  // (db here is typed loosely because we're inside the router and using
  // the same Drizzle instance via ctx in the actual implementation.)
}

export const tasksRouter = router({
  list: protectedProcedure.input(ListTasksInput).query(async ({ ctx, input }) => {
    const owned = await ctx.db
      .select({ id: projects.id })
      .from(projects)
      .where(and(eq(projects.id, input.projectId), eq(projects.ownerId, ctx.currentUserId)))
      .limit(1);
    if (owned.length === 0) throw new TRPCError({ code: 'FORBIDDEN', message: 'Project not accessible' });

    const where = input.status
      ? and(eq(tasks.projectId, input.projectId), eq(tasks.status, input.status))
      : eq(tasks.projectId, input.projectId);
    const rows = await ctx.db.select().from(tasks).where(where).orderBy(desc(tasks.createdAt));
    return rows.map(toDto);
  }),

  create: protectedProcedure.input(CreateTaskInput).mutation(async ({ ctx, input }) => {
    const owned = await ctx.db
      .select({ id: projects.id })
      .from(projects)
      .where(and(eq(projects.id, input.projectId), eq(projects.ownerId, ctx.currentUserId)))
      .limit(1);
    if (owned.length === 0) throw new TRPCError({ code: 'FORBIDDEN', message: 'Project not accessible' });

    const inserted = await ctx.db
      .insert(tasks)
      .values({
        projectId: input.projectId,
        title: input.title,
        description: input.description ?? null,
        priority: input.priority ?? 'med',
        assigneeId: input.assigneeId ?? null,
        dueAt: input.dueAt ? new Date(input.dueAt) : null,
      })
      .returning();

    const dto = toDto(inserted[0]);
    publisher.publish(input.projectId, {
      type: 'task_created',
      taskId: dto.id,
      occurredAt: new Date().toISOString(),
    });
    return dto;
  }),

  updateStatus: protectedProcedure.input(UpdateTaskStatusInput).mutation(async ({ ctx, input }) => {
    const updated = await ctx.db
      .update(tasks)
      .set({ status: input.status, updatedAt: new Date() })
      .where(eq(tasks.id, input.id))
      .returning();
    if (updated.length === 0) throw new TRPCError({ code: 'NOT_FOUND', message: 'Task not found' });
    const dto = toDto(updated[0]);
    publisher.publish(dto.projectId, {
      type: 'task_status_changed',
      taskId: dto.id,
      occurredAt: new Date().toISOString(),
    });
    return dto;
  }),

  assign: protectedProcedure.input(AssignTaskInput).mutation(async ({ ctx, input }) => {
    const updated = await ctx.db
      .update(tasks)
      .set({ assigneeId: input.assigneeId, updatedAt: new Date() })
      .where(eq(tasks.id, input.id))
      .returning();
    if (updated.length === 0) throw new TRPCError({ code: 'NOT_FOUND', message: 'Task not found' });
    const dto = toDto(updated[0]);
    publisher.publish(dto.projectId, {
      type: 'task_assigned',
      taskId: dto.id,
      occurredAt: new Date().toISOString(),
    });
    return dto;
  }),

  delete: protectedProcedure.input(DeleteTaskInput).mutation(async ({ ctx, input }) => {
    const deleted = await ctx.db.delete(tasks).where(eq(tasks.id, input.id)).returning();
    if (deleted.length === 0) throw new TRPCError({ code: 'NOT_FOUND', message: 'Task not found' });
    publisher.publish(deleted[0].projectId, {
      type: 'task_deleted',
      taskId: deleted[0].id,
      occurredAt: new Date().toISOString(),
    });
    return { ok: true as const };
  }),

  /**
   * Long-lived subscription. tRPC's `observable()` returns an
   * `Observable<TaskActivityEvent>` that the (future) Next.js client can
   * consume via `useSubscription`. Disconnect = `unsubscribe()` = the
   * controller aborts the AsyncIterable from the publisher.
   */
  onProjectActivity: protectedProcedure
    .input(z.object({ projectId: z.string().uuid() }))
    .subscription(({ input }) =>
      observable<TaskActivityEvent>((emit) => {
        const ac = new AbortController();
        (async () => {
          for await (const evt of publisher.subscribe(input.projectId, ac.signal)) {
            emit.next(evt);
          }
        })().catch((err) => emit.error(err));
        return () => ac.abort();
      }),
    ),
});
