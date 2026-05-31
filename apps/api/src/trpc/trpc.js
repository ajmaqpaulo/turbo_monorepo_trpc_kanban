"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.protectedProcedure = exports.procedure = exports.middleware = exports.router = void 0;
const server_1 = require("@trpc/server");
/**
 * tRPC initialization. The `errorFormatter` produces a stable shape that
 * clients can switch on: `{ message, code, data: { stableCode, requestId, ... } }`.
 *
 * The `t.procedure` we export is the base for both queries and mutations.
 * `protectedProcedure` requires a valid currentUserId — that is how we keep
 * the public surface honest without a separate guard layer.
 */
const t = server_1.initTRPC.context().create({
    errorFormatter({ shape, error, ctx }) {
        return {
            ...shape,
            data: {
                ...shape.data,
                stableCode: codeFor(error),
                requestId: ctx?.requestId,
            },
        };
    },
});
function codeFor(error) {
    switch (error.code) {
        case 'BAD_REQUEST': return 'INVALID_INPUT';
        case 'UNAUTHORIZED': return 'UNAUTHORIZED';
        case 'FORBIDDEN': return 'FORBIDDEN';
        case 'NOT_FOUND': return 'NOT_FOUND';
        case 'CONFLICT': return 'CONFLICT';
        case 'PRECONDITION_FAILED': return 'PRECONDITION_FAILED';
        default: return 'INTERNAL';
    }
}
exports.router = t.router;
exports.middleware = t.middleware;
exports.procedure = t.procedure;
exports.protectedProcedure = exports.procedure.use(({ ctx, next }) => {
    if (!ctx.currentUserId) {
        throw new server_1.TRPCError({ code: 'UNAUTHORIZED', message: 'x-user-id header required for this procedure' });
    }
    return next({ ctx: { ...ctx, currentUserId: ctx.currentUserId } });
});
