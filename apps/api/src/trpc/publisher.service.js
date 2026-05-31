"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.TaskActivityPublisher = void 0;
const common_1 = require("@nestjs/common");
const node_events_1 = require("node:events");
/**
 * In-process EventEmitter that backs the `tasks.onProjectActivity`
 * subscription. Production would route through Redis pub/sub so multiple
 * API replicas can broadcast to the right subscribers; the in-process
 * variant is enough for the demo and zero-dependency.
 */
let TaskActivityPublisher = class TaskActivityPublisher {
    emitter = new node_events_1.EventEmitter();
    // Allow many concurrent subscribers without warning noise.
    constructor() { this.emitter.setMaxListeners(0); }
    publish(projectId, event) {
        this.emitter.emit(`project:${projectId}`, event);
    }
    /** Yields events forever; for-await caller controls lifecycle. */
    async *subscribe(projectId, signal) {
        const channel = `project:${projectId}`;
        const queue = [];
        let resolveNext = null;
        const onEvent = (evt) => {
            queue.push(evt);
            resolveNext?.();
            resolveNext = null;
        };
        this.emitter.on(channel, onEvent);
        try {
            while (!signal?.aborted) {
                if (queue.length === 0) {
                    await new Promise((resolve) => {
                        resolveNext = resolve;
                        signal?.addEventListener('abort', () => resolve(), { once: true });
                    });
                }
                while (queue.length > 0) {
                    yield queue.shift();
                }
            }
        }
        finally {
            this.emitter.off(channel, onEvent);
        }
    }
    onModuleDestroy() {
        this.emitter.removeAllListeners();
    }
};
exports.TaskActivityPublisher = TaskActivityPublisher;
exports.TaskActivityPublisher = TaskActivityPublisher = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [])
], TaskActivityPublisher);
