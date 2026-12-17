import { useEffect, useState } from 'react';
import { PortfolioProject } from '../data/projects';
import { formatProjectNumber } from '../utils/filterProjects';

interface ProjectRunnerModalProps {
  project: PortfolioProject | null;
  onClose: () => void;
  onNavigate: (direction: 'prev' | 'next') => void;
}

export function ProjectRunnerModal({
  project,
  onClose,
  onNavigate,
}: ProjectRunnerModalProps) {
  const [reloadNonce, setReloadNonce] = useState(0);

  useEffect(() => {
    if (!project) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [project, onClose]);

  if (!project) return null;

  const projectUrl = `/projects/${project.slug}/index.html`;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="runner-project-title"
      className="fixed inset-0 z-50 flex flex-col bg-zinc-950/75 backdrop-blur-xs p-3 sm:p-6"
    >
      <div className="mx-auto flex h-full w-full max-w-6xl flex-col overflow-hidden rounded-xl border border-zinc-200 bg-white shadow-2xl">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-zinc-200 bg-white px-4 py-3 sm:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <span className="font-mono-num text-sm font-semibold text-blue-600">
              {formatProjectNumber(project.number)}
            </span>
            <h2
              id="runner-project-title"
              className="truncate text-base font-semibold text-zinc-900"
            >
              {project.title}
            </h2>
            <span className="hidden sm:inline text-xs text-zinc-500">
              {project.topic}
            </span>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => onNavigate('prev')}
              aria-label="Previous project"
              className="cursor-pointer rounded-lg border border-zinc-200 bg-white px-3 py-1.5 text-xs font-medium text-zinc-700 transition-colors hover:bg-zinc-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
            >
              Prev
            </button>
            <button
              type="button"
              onClick={() => onNavigate('next')}
              aria-label="Next project"
              className="cursor-pointer rounded-lg border border-zinc-200 bg-white px-3 py-1.5 text-xs font-medium text-zinc-700 transition-colors hover:bg-zinc-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
            >
              Next
            </button>
            <button
              type="button"
              onClick={() => setReloadNonce((n) => n + 1)}
              aria-label="Reload current project"
              className="cursor-pointer rounded-lg border border-zinc-200 bg-white px-3 py-1.5 text-xs font-medium text-zinc-700 transition-colors hover:bg-zinc-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
            >
              Reload
            </button>
            <a
              href={projectUrl}
              target="_blank"
              rel="noreferrer"
              className="hidden sm:inline-block rounded-lg border border-zinc-200 bg-white px-3 py-1.5 text-xs font-medium text-zinc-700 transition-colors hover:bg-zinc-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
            >
              Open Standalone
            </a>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close project preview"
              className="cursor-pointer rounded-lg bg-zinc-900 px-3 py-1.5 text-xs font-medium text-white transition-colors hover:bg-zinc-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
            >
              Close
            </button>
          </div>
        </div>

        <div className="relative flex-1 bg-zinc-100">
          <iframe
            key={`${project.slug}-${reloadNonce}`}
            title={`${project.title} live preview`}
            src={projectUrl}
            className="h-full w-full border-0 bg-white"
          />
        </div>
      </div>
    </div>
  );
}
