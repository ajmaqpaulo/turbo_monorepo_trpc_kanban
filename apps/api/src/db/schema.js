"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.tasksRelations = exports.projectsRelations = exports.usersRelations = exports.tasks = exports.projects = exports.users = exports.taskPriorityEnum = exports.taskStatusEnum = void 0;
const pg_core_1 = require("drizzle-orm/pg-core");
const drizzle_orm_1 = require("drizzle-orm");
exports.taskStatusEnum = (0, pg_core_1.pgEnum)('task_status', ['todo', 'doing', 'done']);
exports.taskPriorityEnum = (0, pg_core_1.pgEnum)('task_priority', ['low', 'med', 'high']);
exports.users = (0, pg_core_1.pgTable)('users', {
    id: (0, pg_core_1.uuid)('id').primaryKey().defaultRandom(),
    email: (0, pg_core_1.text)('email').notNull().unique(),
    displayName: (0, pg_core_1.text)('display_name').notNull(),
    createdAt: (0, pg_core_1.timestamp)('created_at', { withTimezone: true }).defaultNow().notNull(),
});
exports.projects = (0, pg_core_1.pgTable)('projects', {
    id: (0, pg_core_1.uuid)('id').primaryKey().defaultRandom(),
    name: (0, pg_core_1.text)('name').notNull(),
    ownerId: (0, pg_core_1.uuid)('owner_id').notNull().references(() => exports.users.id, { onDelete: 'cascade' }),
    archivedAt: (0, pg_core_1.timestamp)('archived_at', { withTimezone: true }),
    createdAt: (0, pg_core_1.timestamp)('created_at', { withTimezone: true }).defaultNow().notNull(),
});
exports.tasks = (0, pg_core_1.pgTable)('tasks', {
    id: (0, pg_core_1.uuid)('id').primaryKey().defaultRandom(),
    projectId: (0, pg_core_1.uuid)('project_id').notNull().references(() => exports.projects.id, { onDelete: 'cascade' }),
    title: (0, pg_core_1.text)('title').notNull(),
    description: (0, pg_core_1.text)('description'),
    status: (0, exports.taskStatusEnum)('status').notNull().default('todo'),
    priority: (0, exports.taskPriorityEnum)('priority').notNull().default('med'),
    assigneeId: (0, pg_core_1.uuid)('assignee_id').references(() => exports.users.id, { onDelete: 'set null' }),
    dueAt: (0, pg_core_1.timestamp)('due_at', { withTimezone: true }),
    createdAt: (0, pg_core_1.timestamp)('created_at', { withTimezone: true }).defaultNow().notNull(),
    updatedAt: (0, pg_core_1.timestamp)('updated_at', { withTimezone: true }).defaultNow().notNull(),
});
exports.usersRelations = (0, drizzle_orm_1.relations)(exports.users, ({ many }) => ({
    ownedProjects: many(exports.projects),
    assignedTasks: many(exports.tasks),
}));
exports.projectsRelations = (0, drizzle_orm_1.relations)(exports.projects, ({ one, many }) => ({
    owner: one(exports.users, { fields: [exports.projects.ownerId], references: [exports.users.id] }),
    tasks: many(exports.tasks),
}));
exports.tasksRelations = (0, drizzle_orm_1.relations)(exports.tasks, ({ one }) => ({
    project: one(exports.projects, { fields: [exports.tasks.projectId], references: [exports.projects.id] }),
    assignee: one(exports.users, { fields: [exports.tasks.assigneeId], references: [exports.users.id] }),
}));
