import { z } from 'zod';

export const PaginationInput = z.object({
  limit: z.number().int().min(1).max(100).default(25),
  cursor: z.string().optional(),
});
export type PaginationInput = z.infer<typeof PaginationInput>;

export const Pagination = <T extends z.ZodTypeAny>(item: T) =>
  z.object({
    items: z.array(item),
    nextCursor: z.string().optional(),
  });
