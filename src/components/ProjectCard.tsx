import { PortfolioProject } from '../data/projects';
import { BugSeverity, getBugsForApp } from '../data/qaAudit';
import { formatProjectNumber } from '../utils/filterProjects';

interface ProjectCardProps {
  project: PortfolioProject;
  onLaunch: (project: PortfolioProject, options?: { openQaNotes?: boolean }) => void;
}

const SEVERITY_RANK: Record<BugSeverity, number> = {
  Critical: 4,
  High: 3,
  Medium: 2,
  Low: 1,
};

const BUG_BADGE_STYLE: Record<BugSeverity, string> = {
  Critical: 'border-red-200 bg-red-50 text-red-700',
  High: 'border-amber-200 bg-amber-50 text-amber-800',
  Medium: 'border-blue-200 bg-blue-50 text-blue-700',
  Low: 'border-zinc-200 bg-zinc-100 text-zinc-700',
};

export function ProjectCard({ project, onLaunch }: ProjectCardProps) {
  const numLabel = formatProjectNumber(project.number);
  const screenshotName = `${numLabel}-${project.slug.replace(/^\d+-/, '')}.png`;
  const appBugs = getBugsForApp(project.slug);

  const highestSeverity =
    appBugs.length > 0
      ? appBugs.reduce<BugSeverity>((best, bug) =>
          SEVERITY_RANK[bug.severity] > SEVERITY_RANK[best] ? bug.severity : best
        , appBugs[0].severity)
      : null;

  return (
    <article
      data-testid={`project-card-${project.slug}`}
      className="group flex flex-col justify-between overflow-hidden rounded-xl border border-zinc-200 bg-white transition-colors hover:border-zinc-300"
    >
      <div>
        <button
          type="button"
          onClick={() => onLaunch(project)}
          aria-label={`Preview ${project.title}`}
          className="relative block aspect-[16/10] w-full cursor-pointer overflow-hidden border-b border-zinc-100 bg-zinc-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-blue-600"
        >
          <img
            src={`/screenshots/${screenshotName}`}
            alt={`${project.title} preview`}
            loading="lazy"
            decoding="async"
            className="h-full w-full object-cover object-top transition-transform duration-300 group-hover:scale-[1.02]"
          />
        </button>

        <div className="p-5 pb-0">
          <div className="flex items-center justify-between gap-2 text-xs text-zinc-500">
            <div className="flex min-w-0 items-center gap-1.5">
              <span className="font-mono-num font-medium text-zinc-900">
                {numLabel}
              </span>
              <span aria-hidden="true">·</span>
              <span className="truncate">{project.topic}</span>
            </div>

            {appBugs.length > 0 && highestSeverity ? (
              <button
                type="button"
                data-testid={`card-qa-badge-${project.slug}`}
                onClick={() => onLaunch(project, { openQaNotes: true })}
                title={`Open QA Notes — ${appBugs.length} ${appBugs.length === 1 ? 'defect' : 'defects'} fixed (highest: ${highestSeverity})`}
                className={`font-mono-num shrink-0 cursor-pointer rounded border px-1.5 py-0.5 text-[10px] font-semibold transition-opacity hover:opacity-80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${BUG_BADGE_STYLE[highestSeverity]}`}
              >
                {appBugs.length} {appBugs.length === 1 ? 'fix' : 'fixes'}
              </button>
            ) : (
              <button
                type="button"
                data-testid={`card-qa-badge-${project.slug}`}
                onClick={() => onLaunch(project, { openQaNotes: true })}
                title="Open QA Notes — verified in automated E2E suite"
                className="font-mono-num shrink-0 cursor-pointer rounded border border-emerald-200 bg-emerald-50 px-1.5 py-0.5 text-[10px] font-semibold text-emerald-700 transition-opacity hover:opacity-80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
              >
                Verified
              </button>
            )}
          </div>

          <h3 className="mt-2.5 text-lg font-semibold tracking-tight text-zinc-900">
            {project.title}
          </h3>

          <p className="mt-1.5 text-sm leading-relaxed text-zinc-600">
            {project.summary}
          </p>
          {project.requiresApiKey && (
            <p className="mt-2 text-xs text-zinc-400">
              Optional key: {project.requiresApiKey}
            </p>
          )}
        </div>
      </div>

      <div className="mt-5 flex items-center justify-between gap-4 border-t border-zinc-100 px-5 py-3.5">
        <span className="truncate text-xs text-zinc-500">
          {project.concepts.join(' · ')}
        </span>
        <button
          type="button"
          onClick={() => onLaunch(project)}
          aria-label={`Launch ${project.title}`}
          className="whitespace-nowrap shrink-0 cursor-pointer rounded-lg bg-zinc-900 px-3.5 py-1.5 text-xs font-medium text-white transition-colors hover:bg-blue-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2"
        >
          Launch App
        </button>
      </div>
    </article>
  );
}
