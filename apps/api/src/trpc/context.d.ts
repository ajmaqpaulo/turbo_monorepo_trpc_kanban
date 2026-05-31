import type { Request, Response } from 'express';
import type { Db } from '../db/client';
/**
 * tRPC context. Built per-request from the Express `req`. Holds the dB
 * handle, the correlation id (mounted by middleware), and the demo
 * "currentUserId" pulled from an `x-user-id` header — production would
 * resolve this from a verified JWT or session.
 */
export interface Context {
    db: Db;
    requestId: string;
    currentUserId: string | null;
}
export declare function createContext(opts: {
    req: Request;
    res: Response;
}): Context;
