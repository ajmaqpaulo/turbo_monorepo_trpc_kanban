import type { Request, Response } from 'express';
import { getDb } from '../db/client';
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

export function createContext(opts: { req: Request; res: Response }): Context {
  const req = opts.req as Request & { requestId?: string };
  const headerUser = req.headers['x-user-id'];
  return {
    db: getDb(),
    requestId: req.requestId ?? 'unknown',
    currentUserId: typeof headerUser === 'string' && headerUser.length > 0 ? headerUser : null,
  };
}
