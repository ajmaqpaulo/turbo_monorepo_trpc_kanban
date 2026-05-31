# @portfolio/web

Next.js 15 Kanban consuming the `@portfolio/api` tRPC router via `@portfolio/shared`.

| | |
|---|---|
| Framework | Next.js 15 (App Router) + @trpc/react-query 11 |
| Styling | Tailwind 3.4 + Arial + glassmorphism iOS minimalista corporativo |
| Dev port | 5180 (rewrites `/trpc/*` -> `localhost:3100`) |

## Run (after backend + DB are ready)

```powershell
cd C:\PROJECTS\PORTFOLIO_CODE\10-trpc-monorepo\backend
pnpm install
pnpm --filter @portfolio/api dev    # one terminal
pnpm --filter @portfolio/web dev    # another terminal
```

## End-to-end type safety in 3 lines

```ts
import { trpc } from '@/lib/trpc';
const { data } = trpc.projects.list.useQuery();   // data is Project[] | undefined
trpc.tasks.create.useMutation();                   // input checked against CreateTaskInput
```

The `AppRouter` type lives in the API package and is re-exported as a TYPE from `@portfolio/shared`. No bundler ever sees backend code; only types cross.

## Layout

```
app/
  layout.tsx        Providers + Arial enforcement
  page.tsx          home with banner + project select + 3-column Kanban
  globals.css       Tailwind + glass utility
components/
  ProjectSelect.tsx pill-row of owned projects
  KanbanColumn.tsx  to-do / doing / done column with status transitions + new-task form
lib/
  trpc.ts           createTRPCReact<AppRouter>() singleton
  providers.tsx     QueryClientProvider + tRPC provider
```
