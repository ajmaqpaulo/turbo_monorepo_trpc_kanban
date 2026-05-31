-- Demo seed: 2 users, 2 projects, 6 tasks.

INSERT INTO "users" ("id", "email", "display_name") VALUES
  ('00000000-0000-0000-0000-000000000001', 'paulo@portfolio.test',   'Paulo Andrade'),
  ('00000000-0000-0000-0000-000000000002', 'alice@portfolio.test',   'Alice Chen')
ON CONFLICT (id) DO NOTHING;

INSERT INTO "projects" ("id", "name", "owner_id") VALUES
  ('00000000-0000-0000-0000-00000000a001', 'Portfolio Showcase',   '00000000-0000-0000-0000-000000000001'),
  ('00000000-0000-0000-0000-00000000a002', 'Resume v3',            '00000000-0000-0000-0000-000000000001')
ON CONFLICT (id) DO NOTHING;

INSERT INTO "tasks" ("id", "project_id", "title", "description", "status", "priority", "assignee_id") VALUES
  ('00000000-0000-0000-0000-00000000b001', '00000000-0000-0000-0000-00000000a001', 'App #07 backend',  'JWT rotation + RBAC',     'done',  'high', '00000000-0000-0000-0000-000000000001'),
  ('00000000-0000-0000-0000-00000000b002', '00000000-0000-0000-0000-00000000a001', 'App #08 backend',  'Spring SOAP',             'done',  'high', '00000000-0000-0000-0000-000000000001'),
  ('00000000-0000-0000-0000-00000000b003', '00000000-0000-0000-0000-00000000a001', 'App #09 backend',  'gRPC microservices',      'doing', 'high', '00000000-0000-0000-0000-000000000001'),
  ('00000000-0000-0000-0000-00000000b004', '00000000-0000-0000-0000-00000000a001', 'App #10 backend',  'tRPC monorepo',           'doing', 'high', '00000000-0000-0000-0000-000000000001'),
  ('00000000-0000-0000-0000-00000000b005', '00000000-0000-0000-0000-00000000a002', 'Update PDF',       'Add the 10-app showcase', 'todo',  'med',  '00000000-0000-0000-0000-000000000002'),
  ('00000000-0000-0000-0000-00000000b006', '00000000-0000-0000-0000-00000000a002', 'Polish copy',      'Final pass on bilingual', 'todo',  'low',  '00000000-0000-0000-0000-000000000002')
ON CONFLICT (id) DO NOTHING;
