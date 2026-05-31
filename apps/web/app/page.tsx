'use client';

import { useEffect, useState } from 'react';
import {
  DndContext,
  DragOverlay,
  type DragEndEvent,
  type DragStartEvent,
  PointerSensor,
  KeyboardSensor,
  useSensor,
  useSensors,
} from '@dnd-kit/core';
import { trpc } from '@/lib/trpc';
import { ProjectSelect } from '@/components/ProjectSelect';
import { KanbanColumn } from '@/components/KanbanColumn';
import type { Task, TaskStatus } from '@portfolio/shared';

if (typeof window !== 'undefined' && !window.__paandradeBanner10) {
  window.__paandradeBanner10 = true;
  console.log('%c' + String.raw`
 ____   _    _   _ ____  ____      _    ____  _____
|  _ \ / \  | \ | |  _ \|  _ \    / \  |  _ \| ____|
| |_) / _ \ |  \| | | | | |_) |  / _ \ | | | |  _|
|  __/ ___ \| |\  | |_| |  _ <  / ___ \| |_| | |___
|_| /_/   \_\_| \_|____/|_| \_\/_/   \_\____/|_____|
`, 'color:#4f46e5;font-family:"Courier New",monospace;font-weight:700');
  console.log('%c10 . trpc-monorepo . Next.js + tRPC . end-to-end type safety',
    'color:#475569;font-family:Arial;font-size:12px;letter-spacing:.12em');
}
declare global { interface Window { __paandradeBanner10?: boolean; } }

export default function HomePage() {
  const projectsQuery = trpc.projects.list.useQuery();
  const [currentId, setCurrentId] = useState<string | null>(null);
  useEffect(() => {
    if (!currentId && projectsQuery.data && projectsQuery.data.length > 0) {
      setCurrentId(projectsQuery.data[0].id);
    }
  }, [currentId, projectsQuery.data]);

  const tasksQuery = trpc.tasks.list.useQuery(
    { projectId: currentId ?? '' },
    { enabled: !!currentId },
  );

  const utils = trpc.useUtils();
  const updateStatusMutation = trpc.tasks.updateStatus.useMutation({
    // Optimistic update: rewrite the cached list before the network confirms,
    // then rollback on error. Makes drag-and-drop feel instant.
    onMutate: async ({ id, status }) => {
      if (!currentId) return { previous: undefined as Task[] | undefined };
      await utils.tasks.list.cancel({ projectId: currentId });
      const previous = utils.tasks.list.getData({ projectId: currentId });
      utils.tasks.list.setData({ projectId: currentId }, (old) =>
        (old ?? []).map((t) => (t.id === id ? { ...t, status } : t)),
      );
      return { previous };
    },
    onError: (_err, _vars, ctx) => {
      if (ctx?.previous && currentId) {
        utils.tasks.list.setData({ projectId: currentId }, ctx.previous);
      }
    },
    onSettled: () => {
      if (currentId) utils.tasks.list.invalidate({ projectId: currentId });
    },
  });

  // Require a 4px drag before triggering — otherwise plain clicks would fire.
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 4 } }),
    useSensor(KeyboardSensor),
  );

  const [activeTask, setActiveTask] = useState<Task | null>(null);

  function handleDragStart(event: DragStartEvent) {
    const task = (tasksQuery.data ?? []).find((t) => t.id === String(event.active.id));
    setActiveTask(task ?? null);
  }

  function handleDragEnd(event: DragEndEvent) {
    setActiveTask(null);
    const { active, over } = event;
    if (!over) return;
    const taskId = String(active.id);
    const fromStatus = active.data.current?.status as TaskStatus | undefined;
    const toStatus = over.data.current?.status as TaskStatus | undefined;
    if (!fromStatus || !toStatus || fromStatus === toStatus) return;
    updateStatusMutation.mutate({ id: taskId, status: toStatus });
  }

  // Shared move handler used by BOTH the buttons and the drag-and-drop —
  // same optimistic update path, same rollback behavior.
  function moveTask(id: string, status: TaskStatus) {
    updateStatusMutation.mutate({ id, status });
  }

  const tasksByStatus = (s: TaskStatus) => (tasksQuery.data ?? []).filter((t) => t.status === s);

  return (
    <>
      <header className="sticky top-0 z-30 backdrop-blur-xl bg-white/60 border-b border-white/60">
        <div className="mx-auto max-w-7xl px-6 md:px-10 py-4 flex items-center justify-between gap-6">
          <div className="flex items-center gap-3">
            <span className="grid h-10 w-10 place-items-center rounded-2xl bg-ink-900 text-white shadow-md">
              <span className="text-[11px] font-bold tracking-tight">PA</span>
            </span>
            <div className="leading-tight">
              <p className="label-eyebrow">10 . portfolio</p>
              <p className="text-sm font-semibold text-ink-900 tracking-tight">tRPC Kanban</p>
            </div>
          </div>
          <span className="text-xs text-ink-500 num-display">
            {tasksQuery.data?.length ?? 0} tasks
          </span>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-6 md:px-10 py-10">
        <section className="max-w-3xl">
          <h1 className="text-4xl md:text-5xl font-bold text-ink-900 tracking-tight">
            One type, zero codegen,
            <span className="bg-gradient-to-r from-indigo-600 via-sky-600 to-violet-600 bg-clip-text text-transparent"> total safety</span>.
          </h1>
          <p className="mt-5 text-base text-ink-600 leading-relaxed">
            The backend exports <code className="font-mono">type AppRouter</code> through{' '}
            <code className="font-mono">@portfolio/shared</code>. This page imports it,
            calls <code className="font-mono">trpc.tasks.create.useMutation()</code>, and TypeScript verifies
            every field against the Zod schema living a few folders away.
          </p>
        </section>

        <section className="mt-8">
          {projectsQuery.data && (
            <ProjectSelect projects={projectsQuery.data} currentId={currentId} onSelect={setCurrentId} />
          )}
        </section>

        <DndContext sensors={sensors} onDragStart={handleDragStart} onDragEnd={handleDragEnd}>
          <section className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-5">
            {currentId ? (
              (['todo', 'doing', 'done'] as TaskStatus[]).map((s) => (
                <KanbanColumn
                  key={s}
                  status={s}
                  tasks={tasksByStatus(s)}
                  projectId={currentId}
                  onCreated={() => tasksQuery.refetch()}
                  onUpdated={() => tasksQuery.refetch()}
                  onMoveTask={moveTask}
                />
              ))
            ) : (
              <p className="text-sm text-ink-500">Loading projects...</p>
            )}
          </section>

          {/* Floating preview of the card while it's being dragged. */}
          <DragOverlay dropAnimation={{ duration: 220 }}>
            {activeTask ? <DragPreview task={activeTask} /> : null}
          </DragOverlay>
        </DndContext>
      </main>

      <footer className="mx-auto max-w-7xl px-6 md:px-10 pb-12">
        <p className="text-xs text-ink-500">Built by <strong>PAANDRADE</strong> . App 10 . Next.js . tRPC . Drizzle</p>
      </footer>
    </>
  );
}

/**
 * Visual-only card rendered inside DragOverlay. It floats with the cursor
 * while the actual list item is faded; no listeners, no buttons, just the
 * "ghost" representation the user is dragging.
 */
function DragPreview({ task }: { task: Task }) {
  const tone: Record<Task['priority'], string> = {
    low: 'bg-slate-500/10 text-slate-600 ring-1 ring-slate-500/20',
    med: 'bg-amber-500/10 text-amber-700 ring-1 ring-amber-500/20',
    high: 'bg-rose-500/10 text-rose-700 ring-1 ring-rose-500/20',
  };
  return (
    <div className="glass rounded-2xl p-3 w-[280px] shadow-2xl rotate-1 ring-2 ring-accent-500/60 bg-white/90 backdrop-blur">
      <div className="flex items-center justify-between gap-2">
        <span className="text-sm font-semibold text-ink-900 truncate">{task.title}</span>
        <span className={['rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider', tone[task.priority]].join(' ')}>
          {task.priority}
        </span>
      </div>
      {task.description && (
        <p className="mt-1 text-xs text-ink-500 line-clamp-2">{task.description}</p>
      )}
    </div>
  );
}
