import { router } from './trpc';
import { usersRouter } from './routers/users.router';
import { projectsRouter } from './routers/projects.router';
import { tasksRouter } from './routers/tasks.router';

/**
 * Root tRPC router. Its TYPE is what gets re-exported from `@portfolio/shared`
 * — that single export is what makes the entire client-side type-safe.
 */
export const appRouter = router({
  users: usersRouter,
  projects: projectsRouter,
  tasks: tasksRouter,
});

export type AppRouter = typeof appRouter;
