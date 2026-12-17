import { PortfolioProject } from '../data/projects';
import { formatProjectNumber } from '../utils/filterProjects';

interface ProjectCardProps {
  project: PortfolioProject;
  onLaunch: (project: PortfolioProject) => void;
}

export function ProjectCard({ project, onLaunch }: ProjectCardProps) {
  const numLabel = formatProjectNumber(project.number);

  return (
    <article
      data-testid={`project-card-${project.slug}`}
      className="flex flex-col justify-between rounded-xl border border-zinc-200 bg-white p-6 transition-colors hover:border-zinc-300"
    >
      <div>
        <div className="flex items-center gap-2 text-xs text-zinc-500">
          <span className="font-mono-num font-medium text-zinc-900">
            {numLabel}
          </span>
          <span aria-hidden="true">·</span>
          <span>{project.topic}</span>
        </div>

        <h3 className="mt-3 text-lg font-semibold tracking-tight text-zinc-900">
          {project.title}
        </h3>

        <p className="mt-2 text-sm leading-relaxed text-zinc-600">
          {project.summary}
        </p>
        {project.requiresApiKey && (
          <p className="mt-2 text-xs text-zinc-400">
            Optional key: {project.requiresApiKey}
          </p>
        )}
      </div>

      <div className="mt-6 flex items-center justify-between gap-4 border-t border-zinc-100 pt-4">
        <span className="truncate text-xs text-zinc-500">
          {project.concepts.join(' · ')}
        </span>
        <button
          type="button"
          onClick={() => onLaunch(project)}
          aria-label={`Launch ${project.title}`}
          className="whitespace-nowrap shrink-0 cursor-pointer rounded-lg bg-zinc-900 px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-blue-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2"
        >
          Launch App
        </button>
      </div>
    </article>
  );
}
