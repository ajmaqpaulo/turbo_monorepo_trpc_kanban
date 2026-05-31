import { z } from 'zod';

export const User = z.object({
  id: z.string().uuid(),
  email: z.string().email(),
  displayName: z.string().min(1).max(120),
  createdAt: z.string().datetime(),
});
export type User = z.infer<typeof User>;

export const ListUsersInput = z.object({
  limit: z.number().int().min(1).max(100).default(25),
});
export type ListUsersInput = z.infer<typeof ListUsersInput>;
