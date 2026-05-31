import { All, Controller, Req, Res } from '@nestjs/common';
import type { Request, Response } from 'express';
import { createExpressMiddleware } from '@trpc/server/adapters/express';

import { appRouter } from '../../trpc/router';
import { createContext } from '../../trpc/context';

/**
 * Mounts the tRPC HTTP adapter at `/trpc/*`. The adapter handles JSON-RPC
 * batching, input validation against the Zod schemas, and the response
 * shape that the @trpc/client library understands.
 */
@Controller('trpc')
export class TrpcController {
  private readonly handler = createExpressMiddleware({
    router: appRouter,
    createContext,
  });

  @All('*')
  handle(@Req() req: Request, @Res() res: Response): void {
    this.handler(req, res, () => undefined);
  }
}
