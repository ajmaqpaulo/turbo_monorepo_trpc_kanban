"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.usersRouter = void 0;
const server_1 = require("@trpc/server");
const drizzle_orm_1 = require("drizzle-orm");
const shared_1 = require("@portfolio/shared");
const trpc_1 = require("../trpc");
const schema_1 = require("../../db/schema");
exports.usersRouter = (0, trpc_1.router)({
    me: trpc_1.protectedProcedure.query(async ({ ctx }) => {
        const found = await ctx.db.select().from(schema_1.users).where((0, drizzle_orm_1.eq)(schema_1.users.id, ctx.currentUserId)).limit(1);
        if (found.length === 0)
            throw new server_1.TRPCError({ code: 'NOT_FOUND', message: 'Current user not found' });
        const u = found[0];
        return shared_1.User.parse({
            id: u.id,
            email: u.email,
            displayName: u.displayName,
            createdAt: u.createdAt.toISOString(),
        });
    }),
    list: trpc_1.procedure.input(shared_1.ListUsersInput).query(async ({ ctx, input }) => {
        const rows = await ctx.db.select().from(schema_1.users).limit(input.limit);
        return rows.map((u) => shared_1.User.parse({
            id: u.id,
            email: u.email,
            displayName: u.displayName,
            createdAt: u.createdAt.toISOString(),
        }));
    }),
});
