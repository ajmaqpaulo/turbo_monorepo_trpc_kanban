'use client';

import { useState } from 'react';
import { useDraggable, useDroppable } from '@dnd-kit/core';
import type { Task, TaskStatus } from '@portfolio/shared';
import { trpc } from '@/lib/trpc';

const columnTitles: Record<TaskStatus, string> = {
  todo: 'To do',
  doing: 'In progress',
  done: 'Done',
};

const columnAccent: Record<TaskStatus, string> = {
  todo: 'from-slate-500/40 to-slate-500/0',
  doing: 'from-amber-500/40 to-amber-500/0',
  done: 'from-emerald-500/40 to-emerald-500/0',
};

const priorityTone: Record<Task['priority'], string> = {
  low: 'bg-slate-500/10 text-slate-600 ring-1 ring-slate-500/20',
  med: 'bg-amber-500/10 text-amber-700 ring-1 ring-amber-500/20',
  high: 'bg-rose-500/10 text-rose-700 ring-1 ring-rose-500/20',
};

function nextStatus(s: TaskStatus): TaskStatus | null {
  return s === 'todo' ? 'doing' : s === 'doing' ? 'done' : null;
}
function prevStatus(s: TaskStatus): TaskStatus | null {
  return s === 'done' ? 'doing' : s === 'doing' ? 'todo' : null;
}

/**
 * The draggable card. The drag listeners live on the title row (the "grab
 * handle"), NOT on the whole <li> — that way the prev/next buttons inside
 * stay clickable and don't trigger a drag.
 */
function DraggableTaskCard({
  task,
  onMove,
}: {
  task: Task;
  onMove: (id: string, status: TaskStatus) => void;
}) {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: task.id,
    data: { status: task.status as TaskStatus },
  });

  const style: React.CSSProperties = {
    transform: transform ? `translate3d(${transform.x}px, ${transform.y}px, 0)` : undefined,
    opacity: isDragging ? 0.35 : 1,
  };

  const prev = prevStatus(task.status as TaskStatus);
  const next = nextStatus(task.status as TaskStatus);

  return (
    <li
      ref={setNodeRef}
      style={style}
      {...attributes}
      className={[
        'glass rounded-2xl p-3 transform-gpu transition will-change-transform',
        isDragging
          ? 'shadow-xl ring-2 ring-accent-500/50'
          : 'hover:-translate-y-0.5 hover:shadow-md',
      ].join(' ')}
    >
      {/* Drag handle area: title + grip indicator. The pointerdown listeners
          are scoped here so clicking the buttons below does NOT start a drag. */}
      <div
        {...listeners}
        className="flex items-center justify-between gap-2 cursor-grab active:cursor-grabbing select-none"
        style={{ touchAction: 'none' }}
        aria-label="Drag to move task"
      >
        <span className="text-sm font-semibold text-ink-900 truncate flex items-center gap-2">
          <GripIcon />
          {task.title}
        </span>
        <span
          className={[
            'rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider',
            priorityTone[task.priority],
          ].join(' ')}
        >
          {task.priority}
        </span>
      </div>

      {task.description && (
        <p className="mt-1 text-xs text-ink-500 line-clamp-2">{task.description}</p>
      )}

      <div className="mt-3 flex justify-between text-[11px] text-ink-500 num-display">
        <span>created {new Date(task.createdAt).toLocaleDateString()}</span>
        {task.dueAt && <span>due {new Date(task.dueAt).toLocaleDateString()}</span>}
      </div>

      <div className="mt-3 flex gap-2">
        {prev && (
          <button
            type="button"
            onPointerDown={(e) => e.stopPropagation()}
            onClick={() => onMove(task.id, prev)}
            className="flex-1 rounded-full bg-white text-[11px] font-bold py-1 ring-1 ring-ink-200 hover:bg-ink-200/30 transition"
          >
            &larr; {prev}
          </button>
        )}
        {next && (
          <button
            type="button"
            onPointerDown={(e) => e.stopPropagation()}
            onClick={() => onMove(task.id, next)}
            className="flex-1 rounded-full bg-ink-900 text-white text-[11px] font-bold py-1 hover:bg-ink-800 transition"
          >
            {next} &rarr;
          </button>
        )}
      </div>
    </li>
  );
}

function GripIcon() {
  return (
    <svg width="10" height="14" viewBox="0 0 10 14" fill="none" aria-hidden className="shrink-0 text-ink-400">
      <circle cx="2" cy="2" r="1.2" fill="currentColor" />
      <circle cx="8" cy="2" r="1.2" fill="currentColor" />
      <circle cx="2" cy="7" r="1.2" fill="currentColor" />
      <circle cx="8" cy="7" r="1.2" fill="currentColor" />
      <circle cx="2" cy="12" r="1.2" fill="currentColor" />
      <circle cx="8" cy="12" r="1.2" fill="currentColor" />
    </svg>
  );
}

export function KanbanColumn({
  status,
  tasks,
  onCreated,
  projectId,
  onMoveTask,
}: {
  status: TaskStatus;
  tasks: Task[];
  projectId: string;
  onCreated: () => void;
  onUpdated: () => void;
  onMoveTask: (id: string, status: TaskStatus) => void;
}) {
  const utils = trpc.useUtils();
  const createMutation = trpc.tasks.create.useMutation({
    onSuccess: () => {
      utils.tasks.list.invalidate({ projectId });
      onCreated();
    },
  });

  const { isOver, setNodeRef } = useDroppable({
    id: `column-${status}`,
    data: { status },
  });

  const [newTitle, setNewTitle] = useState('');

  return (
    <section
      ref={setNodeRef}
      className={[
        'relative glass-strong rounded-3xl p-5 flex flex-col min-h-[520px] transition-all',
        isOver
          ? 'ring-2 ring-accent-500/70 scale-[1.01] shadow-lg'
          : 'ring-1 ring-white/0',
      ].join(' ')}
    >
      {/* Top accent gradient for column identity */}
      <div
        aria-hidden
        className={[
          'pointer-events-none absolute inset-x-0 top-0 h-1 rounded-t-3xl bg-gradient-to-r',
          columnAccent[status],
        ].join(' ')}
      />

      <div className="flex items-center justify-between mb-4">
        <div>
          <p className="label-eyebrow">{columnTitles[status]}</p>
          <p className="num-display text-2xl font-semibold text-ink-900 mt-1">{tasks.length}</p>
        </div>
        {isOver && (
          <span className="text-[10px] font-bold uppercase tracking-wider text-accent-600 bg-accent-500/10 ring-1 ring-accent-500/30 rounded-full px-2 py-0.5">
            drop here
          </span>
        )}
      </div>

      <ul className="flex-1 space-y-2 overflow-y-auto pr-1">
        {tasks.length === 0 && (
          <li
            className={[
              'text-xs italic rounded-2xl border-2 border-dashed py-6 text-center transition',
              isOver
                ? 'border-accent-500/60 text-accent-700 bg-accent-500/5'
                : 'border-ink-200 text-ink-500',
            ].join(' ')}
          >
            {isOver ? 'Release to drop' : 'No tasks here.'}
          </li>
        )}
        {tasks.map((t) => (
          <DraggableTaskCard key={t.id} task={t} onMove={onMoveTask} />
        ))}
      </ul>

      {status === 'todo' && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!newTitle.trim()) return;
            createMutation.mutate({ projectId, title: newTitle.trim() });
            setNewTitle('');
          }}
          className="mt-3 flex gap-2"
        >
          <input
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
            placeholder="New task title..."
            className="flex-1 rounded-full bg-white/70 border border-ink-200 px-3 py-1.5 text-xs focus:outline-none focus:ring-2 focus:ring-accent-500"
          />
          <button
            type="submit"
            disabled={createMutation.isPending}
            className="rounded-full bg-ink-900 text-white text-xs font-bold px-3 py-1.5 disabled:opacity-50 hover:bg-ink-800 transition"
          >
            add
          </button>
        </form>
      )}
    </section>
  );
}
