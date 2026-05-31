import { Injectable, OnModuleDestroy } from '@nestjs/common';
import { EventEmitter } from 'node:events';

import type { TaskActivityEvent } from '@portfolio/shared';

/**
 * In-process EventEmitter that backs the `tasks.onProjectActivity`
 * subscription. Production would route through Redis pub/sub so multiple
 * API replicas can broadcast to the right subscribers; the in-process
 * variant is enough for the demo and zero-dependency.
 */
@Injectable()
export class TaskActivityPublisher implements OnModuleDestroy {
  private readonly emitter = new EventEmitter();
  // Allow many concurrent subscribers without warning noise.
  constructor() { this.emitter.setMaxListeners(0); }

  publish(projectId: string, event: TaskActivityEvent): void {
    this.emitter.emit(`project:${projectId}`, event);
  }

  /** Yields events forever; for-await caller controls lifecycle. */
  async *subscribe(projectId: string, signal?: AbortSignal): AsyncIterable<TaskActivityEvent> {
    const channel = `project:${projectId}`;
    const queue: TaskActivityEvent[] = [];
    let resolveNext: ((v: void) => void) | null = null;

    const onEvent = (evt: TaskActivityEvent) => {
      queue.push(evt);
      resolveNext?.();
      resolveNext = null;
    };
    this.emitter.on(channel, onEvent);

    try {
      while (!signal?.aborted) {
        if (queue.length === 0) {
          await new Promise<void>((resolve) => {
            resolveNext = resolve;
            signal?.addEventListener('abort', () => resolve(), { once: true });
          });
        }
        while (queue.length > 0) {
          yield queue.shift()!;
        }
      }
    } finally {
      this.emitter.off(channel, onEvent);
    }
  }

  onModuleDestroy(): void {
    this.emitter.removeAllListeners();
  }
}
