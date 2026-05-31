"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.projectsRouter = void 0;
const server_1 = require("@trpc/server");
const drizzle_orm_1 = require("drizzle-orm");
const shared_1 = require("@portfolio/shared");
const trpc_1 = require("../trpc");
const schema_1 = require("../../db/schema");
function toDto(row) {
    return shared_1.Project.parse({
        id: row.id,
        name: row.name,
        ownerId: row.ownerId,
        archivedAt: row.archivedAt ? row.archivedAt.toISOString() : null,
        createdAt: row.createdAt.toISOString(),
    });
}
exports.projectsRouter = (0, trpc_1.router)({
    list: trpc_1.protectedProcedure.input(shared_1.ListProjectsInput.optional()).query(async ({ ctx, input }) => {
        const includeArchived = input?.includeArchived ?? false;
        const where = includeArchived
            ? (0, drizzle_orm_1.eq)(schema_1.projects.ownerId, ctx.currentUserId)
            : (0, drizzle_orm_1.and)((0, drizzle_orm_1.eq)(schema_1.projects.ownerId, ctx.currentUserId), (0, drizzle_orm_1.isNull)(schema_1.projects.archivedAt));
        const rows = await ctx.db.select().from(schema_1.projects).where(where);
        return rows.map(toDto);
    }),
    byId: trpc_1.protectedProcedure.input(shared_1.ProjectById).query(async ({ ctx, input }) => {
        const rows = await ctx.db.select().from(schema_1.projects).where((0, drizzle_orm_1.eq)(schema_1.projects.id, input.id)).limit(1);
        if (rows.length === 0)
            throw new server_1.TRPCError({ code: 'NOT_FOUND', message: 'Project not found' });
        if (rows[0].ownerId !== ctx.currentUserId)
            throw new server_1.TRPCError({ code: 'FORBIDDEN', message: 'Not owner' });
        return toDto(rows[0]);
    }),
    create: trpc_1.protectedProcedure.input(shared_1.CreateProjectInput).mutation(async ({ ctx, input }) => {
        const inserted = await ctx.db
            .insert(schema_1.projects)
            .values({ name: input.name, ownerId: ctx.currentUserId })
            .returning();
        return toDto(inserted[0]);
    }),
    archive: trpc_1.protectedProcedure.input(shared_1.ProjectById).mutation(async ({ ctx, input }) => {
        const updated = await ctx.db
            .update(schema_1.projects)
            .set({ archivedAt: new Date() })
            .where((0, drizzle_orm_1.and)((0, drizzle_orm_1.eq)(schema_1.projects.id, input.id), (0, drizzle_orm_1.eq)(schema_1.projects.ownerId, ctx.currentUserId)))
            .returning();
        if (updated.length === 0)
            throw new server_1.TRPCError({ code: 'NOT_FOUND', message: 'Project not found' });
        return toDto(updated[0]);
    }),
    unarchive: trpc_1.protectedProcedure.input(shared_1.ProjectById).mutation(async ({ ctx, input }) => {
        const updated = await ctx.db
            .update(schema_1.projects)
            .set({ archivedAt: null })
            .where((0, drizzle_orm_1.and)((0, drizzle_orm_1.eq)(schema_1.projects.id, input.id), (0, drizzle_orm_1.eq)(schema_1.projects.ownerId, ctx.currentUserId)))
            .returning();
        if (updated.length === 0)
            throw new server_1.TRPCError({ code: 'NOT_FOUND', message: 'Project not found' });
        return toDto(updated[0]);
    }),
});
