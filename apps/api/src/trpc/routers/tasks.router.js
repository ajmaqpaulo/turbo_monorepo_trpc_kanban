"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.tasksRouter = exports.publisherSingleton = void 0;
const observable_1 = require("@trpc/server/observable");
const server_1 = require("@trpc/server");
const drizzle_orm_1 = require("drizzle-orm");
const zod_1 = require("zod");
const shared_1 = require("@portfolio/shared");
const trpc_1 = require("../trpc");
const schema_1 = require("../../db/schema");
const publisher_service_1 = require("../publisher.service");
// Module-level singleton so the same instance is shared between mutation
// handlers and the subscription. In production this would come through
// NestJS DI; for tRPC procedures we keep it process-local on purpose.
const publisher = new publisher_service_1.TaskActivityPublisher();
exports.publisherSingleton = publisher;
function toDto(row) {
    return shared_1.Task.parse({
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
async function assertProjectAccessible(db, projectId, userId) {
    // (db here is typed loosely because we're inside the router and using
    // the same Drizzle instance via ctx in the actual implementation.)
}
exports.tasksRouter = (0, trpc_1.router)({
    list: trpc_1.protectedProcedure.input(shared_1.ListTasksInput).query(async ({ ctx, input }) => {
        const owned = await ctx.db
            .select({ id: schema_1.projects.id })
            .from(schema_1.projects)
            .where((0, drizzle_orm_1.and)((0, drizzle_orm_1.eq)(schema_1.projects.id, input.projectId), (0, drizzle_orm_1.eq)(schema_1.projects.ownerId, ctx.currentUserId)))
            .limit(1);
        if (owned.length === 0)
            throw new server_1.TRPCError({ code: 'FORBIDDEN', message: 'Project not accessible' });
        const where = input.status
            ? (0, drizzle_orm_1.and)((0, drizzle_orm_1.eq)(schema_1.tasks.projectId, input.projectId), (0, drizzle_orm_1.eq)(schema_1.tasks.status, input.status))
            : (0, drizzle_orm_1.eq)(schema_1.tasks.projectId, input.projectId);
        const rows = await ctx.db.select().from(schema_1.tasks).where(where).orderBy((0, drizzle_orm_1.desc)(schema_1.tasks.createdAt));
        return rows.map(toDto);
    }),
    create: trpc_1.protectedProcedure.input(shared_1.CreateTaskInput).mutation(async ({ ctx, input }) => {
        const owned = await ctx.db
            .select({ id: schema_1.projects.id })
            .from(schema_1.projects)
            .where((0, drizzle_orm_1.and)((0, drizzle_orm_1.eq)(schema_1.projects.id, input.projectId), (0, drizzle_orm_1.eq)(schema_1.projects.ownerId, ctx.currentUserId)))
            .limit(1);
        if (owned.length === 0)
            throw new server_1.TRPCError({ code: 'FORBIDDEN', message: 'Project not accessible' });
        const inserted = await ctx.db
            .insert(schema_1.tasks)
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
    updateStatus: trpc_1.protectedProcedure.input(shared_1.UpdateTaskStatusInput).mutation(async ({ ctx, input }) => {
        const updated = await ctx.db
            .update(schema_1.tasks)
            .set({ status: input.status, updatedAt: new Date() })
            .where((0, drizzle_orm_1.eq)(schema_1.tasks.id, input.id))
            .returning();
        if (updated.length === 0)
            throw new server_1.TRPCError({ code: 'NOT_FOUND', message: 'Task not found' });
        const dto = toDto(updated[0]);
        publisher.publish(dto.projectId, {
            type: 'task_status_changed',
            taskId: dto.id,
            occurredAt: new Date().toISOString(),
        });
        return dto;
    }),
    assign: trpc_1.protectedProcedure.input(shared_1.AssignTaskInput).mutation(async ({ ctx, input }) => {
        const updated = await ctx.db
            .update(schema_1.tasks)
            .set({ assigneeId: input.assigneeId, updatedAt: new Date() })
            .where((0, drizzle_orm_1.eq)(schema_1.tasks.id, input.id))
            .returning();
        if (updated.length === 0)
            throw new server_1.TRPCError({ code: 'NOT_FOUND', message: 'Task not found' });
        const dto = toDto(updated[0]);
        publisher.publish(dto.projectId, {
            type: 'task_assigned',
            taskId: dto.id,
            occurredAt: new Date().toISOString(),
        });
        return dto;
    }),
    delete: trpc_1.protectedProcedure.input(shared_1.DeleteTaskInput).mutation(async ({ ctx, input }) => {
        const deleted = await ctx.db.delete(schema_1.tasks).where((0, drizzle_orm_1.eq)(schema_1.tasks.id, input.id)).returning();
        if (deleted.length === 0)
            throw new server_1.TRPCError({ code: 'NOT_FOUND', message: 'Task not found' });
        publisher.publish(deleted[0].projectId, {
            type: 'task_deleted',
            taskId: deleted[0].id,
            occurredAt: new Date().toISOString(),
        });
        return { ok: true };
    }),
    /**
     * Long-lived subscription. tRPC's `observable()` returns an
     * `Observable<TaskActivityEvent>` that the (future) Next.js client can
     * consume via `useSubscription`. Disconnect = `unsubscribe()` = the
     * controller aborts the AsyncIterable from the publisher.
     */
    onProjectActivity: trpc_1.protectedProcedure
        .input(zod_1.z.object({ projectId: zod_1.z.string().uuid() }))
        .subscription(({ input }) => (0, observable_1.observable)((emit) => {
        const ac = new AbortController();
        (async () => {
            for await (const evt of publisher.subscribe(input.projectId, ac.signal)) {
                emit.next(evt);
            }
        })().catch((err) => emit.error(err));
        return () => ac.abort();
    })),
});
