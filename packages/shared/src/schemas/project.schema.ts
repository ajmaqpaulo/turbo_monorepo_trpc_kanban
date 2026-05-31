import { z } from 'zod';

export const Project = z.object({
  id: z.string().uuid(),
  name: z.string().min(1).max(200),
  ownerId: z.string().uuid(),
  archivedAt: z.string().datetime().nullable(),
  createdAt: z.string().datetime(),
});
export type Project = z.infer<typeof Project>;

export const CreateProjectInput = z.object({
  name: z.string().min(1).max(200),
});
export type CreateProjectInput = z.infer<typeof CreateProjectInput>;

export const ListProjectsInput = z.object({
  includeArchived: z.boolean().optional(),
});
export type ListProjectsInput = z.infer<typeof ListProjectsInput>;

export const ProjectById = z.object({ id: z.string().uuid() });
export type ProjectById = z.infer<typeof ProjectById>;
