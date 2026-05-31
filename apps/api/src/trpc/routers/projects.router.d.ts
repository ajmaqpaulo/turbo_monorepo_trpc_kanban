export declare const projectsRouter: import("@trpc/server").TRPCBuiltRouter<{
    ctx: import("../context").Context;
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
