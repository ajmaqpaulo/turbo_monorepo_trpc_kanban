import { z } from 'zod';

export const TaskStatus = z.enum(['todo', 'doing', 'done']);
export type TaskStatus = z.infer<typeof TaskStatus>;

export const TaskPriority = z.enum(['low', 'med', 'high']);
export type TaskPriority = z.infer<typeof TaskPriority>;

export const Task = z.object({
  id: z.string().uuid(),
  projectId: z.string().uuid(),
  title: z.string().min(1).max(200),
  description: z.string().nullable(),
  status: TaskStatus,
  priority: TaskPriority,
  assigneeId: z.string().uuid().nullable(),
  dueAt: z.string().datetime().nullable(),
  createdAt: z.string().datetime(),
  updatedAt: z.string().datetime(),
});
export type Task = z.infer<typeof Task>;

export const ListTasksInput = z.object({
  projectId: z.string().uuid(),
  status: TaskStatus.optional(),
});
export type ListTasksInput = z.infer<typeof ListTasksInput>;

export const CreateTaskInput = z.object({
  projectId: z.string().uuid(),
  title: z.string().min(1).max(200),
  description: z.string().max(2000).optional(),
  priority: TaskPriority.optional(),
  assigneeId: z.string().uuid().optional(),
  dueAt: z.string().datetime().optional(),
});
export type CreateTaskInput = z.infer<typeof CreateTaskInput>;

export const UpdateTaskStatusInput = z.object({
  id: z.string().uuid(),
  status: TaskStatus,
});
export type UpdateTaskStatusInput = z.infer<typeof UpdateTaskStatusInput>;

export const AssignTaskInput = z.object({
  id: z.string().uuid(),
  assigneeId: z.string().uuid().nullable(),
});
export type AssignTaskInput = z.infer<typeof AssignTaskInput>;

export const DeleteTaskInput = z.object({ id: z.string().uuid() });
export type DeleteTaskInput = z.infer<typeof DeleteTaskInput>;

export const TaskActivityEvent = z.object({
  type: z.enum(['task_created', 'task_status_changed', 'task_assigned', 'task_deleted']),
  taskId: z.string().uuid(),
  occurredAt: z.string().datetime(),
});
export type TaskActivityEvent = z.infer<typeof TaskActivityEvent>;
