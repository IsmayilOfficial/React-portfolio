import { useEffect, useState } from 'react';
import { TopicGroup } from '../data/projects';
import { getTestSuiteTotals, QA_PROFILE } from '../data/qaAudit';

interface PortfolioHeaderProps {
  activeGroup: TopicGroup;
  onSelectGroup: (group: TopicGroup) => void;
  onLaunchFeatured: () => void;
  onOpenContact: () => void;
}

interface CiRunStatus {
  conclusion: 'success' | 'failure' | 'cancelled' | 'other';
  htmlUrl: string;
  runNumber: number;
  updatedAt: string;
}

const NAV_ITEMS: { label: string; group: TopicGroup }[] = [
  { label: 'All Projects', group: 'All' },
  { label: 'Hooks & State', group: 'Hooks & State' },
  { label: 'Forms & Refs', group: 'Forms & Refs' },
  { label: 'Context & Reducer', group: 'Context & Reducer' },
  { label: 'Router & APIs', group: 'Router & APIs' },
];

export function PortfolioHeader({
  activeGroup,
  onSelectGroup,
  onLaunchFeatured,
  onOpenContact,
}: PortfolioHeaderProps) {
  const [ciStatus, setCiStatus] = useState<CiRunStatus | null>(null);
  const { passed, total, passRate } = getTestSuiteTotals();

  useEffect(() => {
    const controller = new AbortController();
    const timeoutId = window.setTimeout(() => controller.abort(), 5000);

    fetch(QA_PROFILE.ciRunsApiUrl, {
      signal: controller.signal,
      headers: { Accept: 'application/vnd.github+json' },
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        const latest = data?.workflow_runs?.[0];
        if (!latest || typeof latest.html_url !== 'string') return;
        const raw = String(latest.conclusion || '').toLowerCase();
        const conclusion: CiRunStatus['conclusion'] =
          raw === 'success'
            ? 'success'
            : raw === 'failure'
              ? 'failure'
              : raw === 'cancelled'
                ? 'cancelled'
                : 'other';
        setCiStatus({
          conclusion,
          htmlUrl: latest.html_url,
          runNumber: Number(latest.run_number) || 0,
          updatedAt: String(latest.updated_at || ''),
        });
      })
      .catch(() => {
        // Offline, rate-limited, or aborted: keep verified static suite totals.
      })
      .finally(() => {
        window.clearTimeout(timeoutId);
      });

    return () => {
      window.clearTimeout(timeoutId);
      controller.abort();
    };
  }, []);

  const badgeHref = ciStatus?.htmlUrl ?? QA_PROFILE.ciWorkflowUrl;
  const isFailure = ciStatus?.conclusion === 'failure';
  const isNeutral = ciStatus?.conclusion === 'cancelled' || ciStatus?.conclusion === 'other';

  const badgeClasses = isFailure
    ? 'border-red-200 bg-red-50 text-red-700 hover:border-red-300 hover:bg-red-100/70'
    : isNeutral
      ? 'border-amber-200 bg-amber-50 text-amber-800 hover:border-amber-300 hover:bg-amber-100/70'
      : 'border-emerald-200 bg-emerald-50 text-emerald-800 hover:border-emerald-300 hover:bg-emerald-100/70';

  const dotClasses = isFailure
    ? 'bg-red-500'
    : isNeutral
      ? 'bg-amber-500'
      : 'bg-emerald-500';

  const badgeText = isFailure
    ? 'CI Failing'
    : isNeutral
      ? 'CI Check'
      : `${passed}/${total}`;

  const badgeSuffix = isFailure || isNeutral ? null : 'CI';

  const badgeDetail = ciStatus
    ? `GitHub Actions CI run${ciStatus.runNumber ? ` #${ciStatus.runNumber}` : ''}: ${ciStatus.conclusion}. Last local suite total: ${passed}/${total} (${passRate}%). Open workflow results.`
    : `Test coverage: ${passed}/${total} checks passing (${passRate}%). View GitHub Actions workflow results.`;

  return (
    <header className="sticky top-0 z-30 border-b border-zinc-200 bg-white/95 backdrop-blur-sm">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2 px-4 py-3 sm:flex-nowrap sm:gap-2.5 sm:px-6 sm:py-3.5">
        <div className="flex items-center gap-2 shrink-0 sm:gap-2.5">
          <a
            href="/"
            className="flex flex-col whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 rounded"
          >
            <span className="text-sm font-bold tracking-tight text-zinc-900 sm:text-base lg:text-lg leading-tight">
              {QA_PROFILE.name}
            </span>
            <span className="text-[11px] font-medium text-blue-600 sm:text-xs">
              {QA_PROFILE.role}
            </span>
          </a>

          <a
            href={badgeHref}
            target="_blank"
            rel="noreferrer"
            data-testid="ci-coverage-badge"
            title={badgeDetail}
            aria-label={badgeDetail}
            className={`hidden sm:inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-md border px-2 py-1 font-mono-num text-[11px] font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${badgeClasses}`}
          >
            <span aria-hidden="true" className={`h-1.5 w-1.5 rounded-full ${dotClasses}`} />
            <span>{badgeText}</span>
            {badgeSuffix && (
              <span className="font-sans text-[10px] font-medium opacity-75">
                {badgeSuffix}
              </span>
            )}
          </a>
        </div>

        <nav
          aria-label="Project categories"
          className="hidden xl:flex items-center gap-3 text-[13px] font-medium"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = activeGroup === item.group;
            return (
              <button
                key={item.group}
                type="button"
                onClick={() => onSelectGroup(item.group)}
                className={`whitespace-nowrap shrink-0 cursor-pointer border-b-2 py-1 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 rounded-sm ${
                  isActive
                    ? 'border-blue-600 text-zinc-900 font-semibold'
                    : 'border-transparent text-zinc-600 hover:text-zinc-900'
                }`}
              >
                {item.label}
              </button>
            );
          })}
          <a
            href="#how-i-test"
            className="whitespace-nowrap shrink-0 border-b-2 border-transparent py-1 text-zinc-600 transition-colors hover:text-zinc-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 rounded-sm"
          >
            How I test
          </a>
        </nav>

        <div className="flex items-center gap-2 shrink-0 sm:gap-2">
          <a
            href="#how-i-test"
            className="xl:hidden whitespace-nowrap text-xs font-medium text-zinc-700 hover:text-blue-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 rounded sm:text-sm"
          >
            How I test
          </a>
          <a
            href={badgeHref}
            target="_blank"
            rel="noreferrer"
            title={badgeDetail}
            aria-label={badgeDetail}
            className={`inline-flex sm:hidden items-center gap-1 whitespace-nowrap shrink-0 rounded-md border px-1.5 py-0.5 font-mono-num text-[10px] font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${badgeClasses}`}
          >
            <span aria-hidden="true" className={`h-1.5 w-1.5 rounded-full ${dotClasses}`} />
            <span>{badgeText}</span>
          </a>
          <a
            href={QA_PROFILE.githubUrl}
            target="_blank"
            rel="noreferrer"
            className="whitespace-nowrap rounded-lg border border-zinc-200 bg-white px-2 py-1 text-xs font-medium text-zinc-700 transition-colors hover:border-zinc-300 hover:text-zinc-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 sm:px-2.5 sm:py-1.5 sm:text-sm"
          >
            GitHub
          </a>
          <button
            type="button"
            onClick={onOpenContact}
            className="whitespace-nowrap cursor-pointer rounded-lg border border-zinc-200 bg-white px-2 py-1 text-xs font-medium text-zinc-700 transition-colors hover:border-zinc-300 hover:text-zinc-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 sm:px-2.5 sm:py-1.5 sm:text-sm"
          >
            {QA_PROFILE.contactLabel}
          </button>
          <button
            type="button"
            onClick={onLaunchFeatured}
            className="hidden sm:inline-flex whitespace-nowrap shrink-0 cursor-pointer rounded-lg bg-blue-600 px-3 py-1.5 text-sm font-medium text-white transition-colors hover:bg-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2"
          >
            Launch Showcase
          </button>
        </div>
      </div>
    </header>
  );
}
