/**
 * Root tRPC router. Its TYPE is what gets re-exported from `@portfolio/shared`
 * — that single export is what makes the entire client-side type-safe.
 */
export declare const appRouter: import("@trpc/server").TRPCBuiltRouter<{
    ctx: import("./context").Context;
    meta: object;
    errorShape: {
        data: {
            stableCode: string;
            requestId: string | undefined;
            code: import("@trpc/server").TRPC_ERROR_CODE_KEY;
            httpStatus: number;
            path?: string;
            stack?: string;
        };
        message: string;
        code: import("@trpc/server").TRPC_ERROR_CODE_NUMBER;
    };
    transformer: false;
}, import("@trpc/server").TRPCDecorateCreateRouterOptions<{
    users: import("@trpc/server").TRPCBuiltRouter<{
        ctx: import("./context").Context;
        meta: object;
        errorShape: {
            data: {
                stableCode: string;
                requestId: string | undefined;
                code: import("@trpc/server").TRPC_ERROR_CODE_KEY;
                httpStatus: number;
                path?: string;
                stack?: string;
            };
            message: string;
            code: import("@trpc/server").TRPC_ERROR_CODE_NUMBER;
        };
        transformer: false;
    }, import("@trpc/server").TRPCDecorateCreateRouterOptions<{
        me: import("@trpc/server").TRPCQueryProcedure<{
            input: void;
            output: {
                id: string;
                email: string;
                displayName: string;
                createdAt: string;
            };
            meta: object;
        }>;
        list: import("@trpc/server").TRPCQueryProcedure<{
            input: {
                limit?: number | undefined;
            };
            output: {
                id: string;
                email: string;
                displayName: string;
                createdAt: string;
            }[];
            meta: object;
        }>;
    }>>;
    projects: import("@trpc/server").TRPCBuiltRouter<{
        ctx: import("./context").Context;
        meta: object;
        errorShape: {
            data: {
                stableCode: string;
                requestId: string | undefined;
                code: import("@trpc/server").TRPC_ERROR_CODE_KEY;
                httpStatus: number;
                path?: string;
                stack?: string;
            };
            message: string;
            code: import("@trpc/server").TRPC_ERROR_CODE_NUMBER;
        };
        transformer: false;
    }, import("@trpc/server").TRPCDecorateCreateRouterOptions<{
        list: import("@trpc/server").TRPCQueryProcedure<{
            input: {
                includeArchived?: boolean | undefined;
            } | undefined;
            output: {
                id: string;
                createdAt: string;
                name: string;
                ownerId: string;
                archivedAt: string | null;
            }[];
            meta: object;
        }>;
        byId: import("@trpc/server").TRPCQueryProcedure<{
            input: {
                id: string;
            };
            output: {
                id: string;
                createdAt: string;
                name: string;
                ownerId: string;
                archivedAt: string | null;
            };
            meta: object;
        }>;
        create: import("@trpc/server").TRPCMutationProcedure<{
            input: {
                name: string;
            };
            output: {
                id: string;
                createdAt: string;
                name: string;
                ownerId: string;
                archivedAt: string | null;
            };
            meta: object;
        }>;
        archive: import("@trpc/server").TRPCMutationProcedure<{
            input: {
                id: string;
            };
            output: {
                id: string;
                createdAt: string;
                name: string;
                ownerId: string;
                archivedAt: string | null;
            };
            meta: object;
        }>;
        unarchive: import("@trpc/server").TRPCMutationProcedure<{
            input: {
                id: string;
            };
            output: {
                id: string;
                createdAt: string;
                name: string;
                ownerId: string;
                archivedAt: string | null;
            };
            meta: object;
        }>;
    }>>;
    tasks: import("@trpc/server").TRPCBuiltRouter<{
        ctx: import("./context").Context;
        meta: object;
        errorShape: {
            data: {
                stableCode: string;
                requestId: string | undefined;
                code: import("@trpc/server").TRPC_ERROR_CODE_KEY;
                httpStatus: number;
                path?: string;
                stack?: string;
            };
            message: string;
            code: import("@trpc/server").TRPC_ERROR_CODE_NUMBER;
        };
        transformer: false;
    }, import("@trpc/server").TRPCDecorateCreateRouterOptions<{
        list: import("@trpc/server").TRPCQueryProcedure<{
            input: {
                projectId: string;
                status?: "todo" | "doing" | "done" | undefined;
            };
            output: {
                status: "todo" | "doing" | "done";
                id: string;
                createdAt: string;
                projectId: string;
                title: string;
                description: string | null;
                priority: "low" | "med" | "high";
                assigneeId: string | null;
                dueAt: string | null;
                updatedAt: string;
            }[];
            meta: object;
        }>;
        create: import("@trpc/server").TRPCMutationProcedure<{
            input: {
                projectId: string;
                title: string;
                description?: string | undefined;
                priority?: "low" | "med" | "high" | undefined;
                assigneeId?: string | undefined;
                dueAt?: string | undefined;
            };
            output: {
                status: "todo" | "doing" | "done";
                id: string;
                createdAt: string;
                projectId: string;
                title: string;
                description: string | null;
                priority: "low" | "med" | "high";
                assigneeId: string | null;
                dueAt: string | null;
                updatedAt: string;
            };
            meta: object;
        }>;
        updateStatus: import("@trpc/server").TRPCMutationProcedure<{
            input: {
                status: "todo" | "doing" | "done";
                id: string;
            };
            output: {
                status: "todo" | "doing" | "done";
                id: string;
                createdAt: string;
                projectId: string;
                title: string;
                description: string | null;
                priority: "low" | "med" | "high";
                assigneeId: string | null;
                dueAt: string | null;
                updatedAt: string;
            };
            meta: object;
        }>;
        assign: import("@trpc/server").TRPCMutationProcedure<{
            input: {
                id: string;
                assigneeId: string | null;
            };
            output: {
                status: "todo" | "doing" | "done";
                id: string;
                createdAt: string;
                projectId: string;
                title: string;
                description: string | null;
                priority: "low" | "med" | "high";
                assigneeId: string | null;
                dueAt: string | null;
                updatedAt: string;
            };
            meta: object;
        }>;
        delete: import("@trpc/server").TRPCMutationProcedure<{
            input: {
                id: string;
            };
            output: {
                ok: true;
            };
            meta: object;
        }>;
        onProjectActivity: import("@trpc/server/dist/unstable-core-do-not-import.d-Dh9CT5RO.cjs").LegacyObservableSubscriptionProcedure<{
            input: {
                projectId: string;
            };
            output: {
                type: "task_created" | "task_status_changed" | "task_assigned" | "task_deleted";
                taskId: string;
                occurredAt: string;
            };
            meta: object;
        }>;
    }>>;
}>>;
export type AppRouter = typeof appRouter;
