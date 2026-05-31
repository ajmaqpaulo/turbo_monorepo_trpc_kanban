# turbo_monorepo_trpc_kanban

End-to-end **type-safe Kanban** in a single **pnpm + Turborepo** monorepo.
The backend (NestJS + tRPC + Drizzle + Postgres) exports its `AppRouter` as
a TypeScript **type** through `@portfolio/shared`; the frontend (Next.js 15 +
React 19 + TanStack Query) imports that type and gets full IntelliSense,
zero codegen, and runtime Zod validation for every payload.

Includes **drag-and-drop** (via `@dnd-kit`) with optimistic UI updates and an
explicit per-button fallback, so every move shows up instantly while the
mutation flies in the background.

---

## What this monorepo demonstrates

| Topic | Detail |
|---|---|
| End-to-end type safety | A single `AppRouter` TYPE crosses the package boundary. No code generation, no schema duplication — just `import type { AppRouter } from '@portfolio/shared'` |
| tRPC procedures | Queries + mutations · protected procedures via `x-user-id` middleware · stable error codes mapped from `TRPCError` |
| Optimistic UI | `useMutation` with `onMutate` rewrites the cached list before the network confirms; `onError` rolls back; drag-and-drop and button clicks share the exact same path |
| Drag-and-drop | `@dnd-kit/core` with `DragOverlay`, droppable columns, draggable cards. Drag handle scoped so buttons inside the card stay clickable |
| Workspace | pnpm workspaces + Turborepo. `apps/api`, `apps/web`, `packages/shared`. `turbo run dev` boots both apps in parallel |
| Data layer | Drizzle ORM with explicit migrations, UUID primary keys, FK constraints, enum columns for `status` / `priority` |
| Tooling | Strict TypeScript everywhere, `transpilePackages` so Next.js compiles the shared package, single tsconfig base shared by all packages |

---

## Architecture

```
                                 browser
                                    │
                                    ▼
                ┌───────────────────────────────────┐
                │  apps/web  (Next.js 15 · :5180)    │
                │  - React 19 + TanStack Query       │
                │  - @dnd-kit drag-and-drop          │
                │  - @trpc/react-query client        │
                └───────────────────┬───────────────┘
                                    │ /trpc/*  (Next rewrite)
                                    ▼
                ┌───────────────────────────────────┐
                │  apps/api  (NestJS · :3100)        │
                │  - @trpc/server adapter            │
                │  - Drizzle ORM                     │
                │  - Pino structured logs            │
                └───────────────────┬───────────────┘
                                    │
                                    ▼
                          PostgreSQL :5438

       packages/shared
       ├── Zod schemas (Task, Project, User, inputs)
       └── export type AppRouter  ← the type that ties both ends
```

---

## Stack

- **pnpm** 9 (workspaces)
- **Turborepo** 2
- **TypeScript** 5
- `apps/api`
  - **Node.js** 20+ · **NestJS** 10
  - **@trpc/server** 11
  - **Drizzle ORM** + **PostgreSQL** 16
  - **drizzle-kit** for migrations
  - **Pino** (`nestjs-pino`) for structured logs
  - **Helmet**, **Zod** at the boundary
- `apps/web`
  - **Next.js** 15 (App Router) · **React** 19
  - **@trpc/react-query** + **TanStack Query** 5
  - **@dnd-kit/core** for drag-and-drop
  - **TailwindCSS** 3
- `packages/shared`
  - **Zod** schemas (used by both ends at runtime)
  - `AppRouter` type re-export (used by web at compile time)

---

## Project layout

```
.
├── apps/
│   ├── api/                  NestJS + tRPC + Drizzle
│   │   ├── src/
│   │   │   ├── main.ts
│   │   │   ├── app.module.ts
│   │   │   ├── config/env.ts        Zod-validated env loader
│   │   │   ├── db/                  Drizzle schema, migrations
│   │   │   └── trpc/
│   │   │       ├── trpc.ts          base + protectedProcedure + error mapping
│   │   │       ├── context.ts
│   │   │       ├── router.ts        appRouter (the implementation)
│   │   │       └── routers/         tasks.router.ts, projects.router.ts, ...
│   │   ├── drizzle.config.ts
│   │   └── package.json
│   └── web/                  Next.js Kanban
│       ├── app/
│       │   ├── layout.tsx
│       │   └── page.tsx             DnD context + columns + optimistic updates
│       ├── components/
│       │   ├── KanbanColumn.tsx     droppable column + draggable task cards
│       │   └── ProjectSelect.tsx
│       └── lib/trpc.ts              typed tRPC client
├── packages/
│   └── shared/               Zod schemas + AppRouter TYPE
│       └── src/
│           ├── index.ts
│           ├── schemas/             common, user, project, task
│           └── types/router-type.ts (re-exports AppRouter)
├── pnpm-workspace.yaml
├── turbo.json
├── tsconfig.base.json
└── package.json
```

---

## Requirements

- **Node.js 20+**
- **pnpm 9+**
- **PostgreSQL 16** (local install OR Docker)

---

## Quick start

```bash
# 1) Start Postgres
docker run -d --name trpc-pg -p 5438:5432 \
  -e POSTGRES_DB=trpc_monorepo \
  -e POSTGRES_USER=trpc \
  -e POSTGRES_PASSWORD=trpc \
  postgres:16-alpine

# 2) Install all workspaces
pnpm install

# 3) Generate + apply Drizzle migrations
pnpm --filter @portfolio/api drizzle:generate
pnpm --filter @portfolio/api drizzle:migrate

# 4) Build the shared package once so apps/api can require its dist
pnpm --filter @portfolio/shared build

# 5) Boot both apps in parallel
pnpm dev
```

| Service | URL |
|---|---|
| Web (Next.js Kanban) | http://localhost:5180 |
| API (NestJS + tRPC) | http://localhost:3100 |
| tRPC endpoint | http://localhost:3100/trpc/<procedureName> |
| Health probes | http://localhost:3100/health/live · `/health/ready` |

---

## Seed data (demo)

The `protectedProcedure` middleware requires an `x-user-id` header.
The web client sends a fixed UUID for demo purposes. To make the Kanban
work, insert a matching user + a sample project:

```sql
INSERT INTO users (id, email, display_name)
VALUES ('00000000-0000-0000-0000-000000000001',
        'demo@portfolio.test', 'Demo User');

INSERT INTO projects (name, owner_id)
VALUES ('Kanban demo', '00000000-0000-0000-0000-000000000001');
```

In a real deployment, replace the static `x-user-id` with a JWT validated
through an auth procedure.

---

## tRPC error model

| HTTP | stableCode | When |
|---|---|---|
| 400 | `INVALID_INPUT` | Zod / `BAD_REQUEST` |
| 401 | `UNAUTHORIZED` | Missing or invalid `x-user-id` |
| 403 | `FORBIDDEN` | Logged in but not allowed on this resource |
| 404 | `NOT_FOUND` | Aggregate doesn't exist |
| 409 | `CONFLICT` | Concurrency / uniqueness violation |
| 412 | `PRECONDITION_FAILED` | Stale read (version mismatch) |
| 500 | `INTERNAL` | Anything else |

The `errorFormatter` injects `requestId` so client-side errors can be
correlated with server logs.

---

## License

MIT — see `LICENSE`.

## Author

Paulo Andrade
