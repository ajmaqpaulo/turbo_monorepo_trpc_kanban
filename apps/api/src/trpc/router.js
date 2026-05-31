"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.appRouter = void 0;
const trpc_1 = require("./trpc");
const users_router_1 = require("./routers/users.router");
const projects_router_1 = require("./routers/projects.router");
const tasks_router_1 = require("./routers/tasks.router");
/**
 * Root tRPC router. Its TYPE is what gets re-exported from `@portfolio/shared`
 * — that single export is what makes the entire client-side type-safe.
 */
exports.appRouter = (0, trpc_1.router)({
    users: users_router_1.usersRouter,
    projects: projects_router_1.projectsRouter,
    tasks: tasks_router_1.tasksRouter,
});
