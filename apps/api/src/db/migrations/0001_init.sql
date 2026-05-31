-- Initial schema for the tRPC monorepo app. Written by hand because we
-- do not run drizzle-kit in this drop. Apply with `psql -f 0001_init.sql`
-- or copy-paste into the SQL editor of your choice.

DO $$ BEGIN
  CREATE TYPE "task_status" AS ENUM ('todo', 'doing', 'done');
EXCEPTION
  WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  CREATE TYPE "task_priority" AS ENUM ('low', 'med', 'high');
EXCEPTION
  WHEN duplicate_object THEN NULL;
END $$;

CREATE TABLE IF NOT EXISTS "users" (
  "id"           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  "email"        TEXT NOT NULL UNIQUE,
  "display_name" TEXT NOT NULL,
  "created_at"   TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS "projects" (
  "id"           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  "name"         TEXT NOT NULL,
  "owner_id"     UUID NOT NULL REFERENCES "users"("id") ON DELETE CASCADE,
  "archived_at"  TIMESTAMPTZ,
  "created_at"   TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS "ix_projects_owner" ON "projects"("owner_id");
CREATE INDEX IF NOT EXISTS "ix_projects_archived" ON "projects"("archived_at");

CREATE TABLE IF NOT EXISTS "tasks" (
  "id"           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  "project_id"   UUID NOT NULL REFERENCES "projects"("id") ON DELETE CASCADE,
  "title"        TEXT NOT NULL,
  "description"  TEXT,
  "status"       task_status NOT NULL DEFAULT 'todo',
  "priority"     task_priority NOT NULL DEFAULT 'med',
  "assignee_id"  UUID REFERENCES "users"("id") ON DELETE SET NULL,
  "due_at"       TIMESTAMPTZ,
  "created_at"   TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  "updated_at"   TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS "ix_tasks_project" ON "tasks"("project_id");
CREATE INDEX IF NOT EXISTS "ix_tasks_assignee" ON "tasks"("assignee_id");
CREATE INDEX IF NOT EXISTS "ix_tasks_status" ON "tasks"("status");
