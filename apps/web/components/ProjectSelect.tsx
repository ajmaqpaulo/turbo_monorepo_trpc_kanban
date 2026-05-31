'use client';

import type { Project } from '@portfolio/shared';

export function ProjectSelect({ projects, currentId, onSelect }: {
  projects: Project[];
  currentId: string | null;
  onSelect: (id: string) => void;
}) {
  return (
    <div className="glass rounded-3xl p-4 flex flex-wrap items-center gap-2">
      <span className="label-eyebrow mr-2">Project</span>
      {projects.map((p) => (
        <button
          key={p.id}
          onClick={() => onSelect(p.id)}
          className={['rounded-full px-3 py-1.5 text-xs font-bold transition',
            p.id === currentId ? 'bg-ink-900 text-white' : 'bg-white/70 text-ink-700 hover:bg-white ring-1 ring-ink-200'].join(' ')}
        >
          {p.name}
        </button>
      ))}
    </div>
  );
}
