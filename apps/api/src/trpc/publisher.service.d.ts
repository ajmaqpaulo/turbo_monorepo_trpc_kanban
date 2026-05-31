import { OnModuleDestroy } from '@nestjs/common';
import type { TaskActivityEvent } from '@portfolio/shared';
/**
 * In-process EventEmitter that backs the `tasks.onProjectActivity`
 * subscription. Production would route through Redis pub/sub so multiple
 * API replicas can broadcast to the right subscribers; the in-process
 * variant is enough for the demo and zero-dependency.
 */
export declare class TaskActivityPublisher implements OnModuleDestroy {
    private readonly emitter;
    constructor();
    publish(projectId: string, event: TaskActivityEvent): void;
    /** Yields events forever; for-await caller controls lifecycle. */
    subscribe(projectId: string, signal?: AbortSignal): AsyncIterable<TaskActivityEvent>;
    onModuleDestroy(): void;
}
