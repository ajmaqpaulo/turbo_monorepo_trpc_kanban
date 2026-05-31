import { Controller, Get } from '@nestjs/common';
import { pingDb } from '../../db/client';

@Controller()
export class HealthController {
  @Get('health/live') live(): { status: 'ok' } { return { status: 'ok' }; }

  @Get('health/ready')
  async ready(): Promise<{ status: 'ready' | 'degraded'; checks: Record<string, string> }> {
    const ok = await pingDb();
    return {
      status: ok ? 'ready' : 'degraded',
      checks: { postgres: ok ? 'ok' : 'down' },
    };
  }
}
