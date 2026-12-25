import { useEffect, useMemo, useState } from 'react';
import { PORTFOLIO_PROJECTS, PortfolioProject, TOPIC_GROUPS, TopicGroup } from './data/projects';
import { AUDIT_BUGS, getTestSuiteTotals, QA_PROFILE } from './data/qaAudit';
import { filterProjects, getAdjacentProject } from './utils/filterProjects';
import { useCiStatus } from './hooks/useCiStatus';
import { PortfolioHeader } from './components/PortfolioHeader';
import { ProjectCard } from './components/ProjectCard';
import { ProjectRunnerModal } from './components/ProjectRunnerModal';
import { HowITestSection } from './components/HowITestSection';
import { RecruiterContactModal } from './components/RecruiterContactModal';

function getInitialProject(): PortfolioProject | null {
  if (typeof window === 'undefined') return null;
  const params = new URLSearchParams(window.location.search);
  const slug = params.get('project');
  if (!slug) return null;
  return PORTFOLIO_PROJECTS.find((p) => p.slug === slug) ?? null;
}

export function App() {
  const [activeGroup, setActiveGroup] = useState<TopicGroup>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [contactModalOpen, setContactModalOpen] = useState(false);
  const [selectedProject, setSelectedProject] =
    useState<PortfolioProject | null>(getInitialProject);
  const [openQaNotesOnLaunch, setOpenQaNotesOnLaunch] = useState(false);
  const ciStatus = useCiStatus();
  const { passed: suitePassed, total: suiteTotal, passRate: suitePassRate } =
    getTestSuiteTotals();
  const criticalCount = useMemo(
    () => AUDIT_BUGS.filter((bug) => bug.severity === 'Critical').length,
    []
  );

  const filteredProjects = useMemo(
    () => filterProjects(PORTFOLIO_PROJECTS, activeGroup, searchQuery),
    [activeGroup, searchQuery]
  );

  useEffect(() => {
    const url = new URL(window.location.href);
    if (selectedProject) {
      url.searchParams.set('project', selectedProject.slug);
    } else {
      url.searchParams.delete('project');
    }
    window.history.replaceState({}, '', url.toString());
  }, [selectedProject]);

  const handleNavigateModal = (direction: 'prev' | 'next') => {
    if (!selectedProject) return;
    const pool =
      filteredProjects.length > 0 ? filteredProjects : PORTFOLIO_PROJECTS;
    const next = getAdjacentProject(pool, selectedProject.slug, direction);
    if (next) {
      setSelectedProject(next);
    }
  };

  const handleResetFilters = () => {
    setActiveGroup('All');
    setSearchQuery('');
  };

  const handleHeaderGroupSelect = (group: TopicGroup) => {
    setActiveGroup(group);
    const el = document.getElementById('portfolio-filters');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleLaunchProject = (
    project: PortfolioProject,
    options?: { openQaNotes?: boolean }
  ) => {
    setOpenQaNotesOnLaunch(Boolean(options?.openQaNotes));
    setSelectedProject(project);
  };

  return (
    <div className="min-h-screen bg-zinc-50 text-zinc-900 flex flex-col">
      <PortfolioHeader
        activeGroup={activeGroup}
        onSelectGroup={handleHeaderGroupSelect}
        onLaunchFeatured={() => handleLaunchProject(PORTFOLIO_PROJECTS[0])}
        onOpenContact={() => setContactModalOpen(true)}
      />

      <main className="mx-auto w-full max-w-6xl flex-1 px-6 py-12">
        <section aria-labelledby="portfolio-heading" className="max-w-3xl">
          <p className="text-sm font-medium text-blue-600">
            {QA_PROFILE.name} · {QA_PROFILE.role} ({QA_PROFILE.subtitle})
          </p>
          <h1
            id="portfolio-heading"
            className="mt-2 text-4xl font-bold tracking-tight text-zinc-900 sm:text-5xl text-balance"
          >
            React Projects Portfolio
          </h1>
          <p className="mt-4 text-base leading-relaxed text-zinc-600">
            Twenty-three React applications audited for API resilience, empty and loading
            states, accessibility, and mobile responsiveness—backed by a Python, Playwright,
            and Pytest end-to-end test suite in CI.
          </p>
        </section>

        <section
          aria-label="Key QA metrics"
          data-testid="hero-kpi-strip"
          className="mt-8 grid grid-cols-2 overflow-hidden rounded-xl border border-zinc-200 bg-white sm:grid-cols-4"
        >
          <div className="border-b border-r border-zinc-100 px-4 py-3.5 sm:border-b-0 sm:px-5 sm:py-4">
            <p className="font-mono-num text-2xl font-bold tracking-tight text-zinc-900">
              {PORTFOLIO_PROJECTS.length}
            </p>
            <p className="mt-0.5 text-xs text-zinc-500">Apps audited &amp; live</p>
          </div>
          <a
            href="#how-i-test"
            className="border-b border-zinc-100 px-4 py-3.5 transition-colors hover:bg-zinc-50 sm:border-b-0 sm:border-r sm:px-5 sm:py-4"
          >
            <p className="font-mono-num text-2xl font-bold tracking-tight text-zinc-900">
              {AUDIT_BUGS.length}
            </p>
            <p className="mt-0.5 text-xs text-zinc-500">
              Defects fixed ({criticalCount} critical)
            </p>
          </a>
          <a
            href="#how-i-test"
            className="border-r border-zinc-100 px-4 py-3.5 transition-colors hover:bg-zinc-50 sm:px-5 sm:py-4"
          >
            <p className="font-mono-num text-2xl font-bold tracking-tight text-emerald-700">
              {suitePassed}/{suiteTotal}
            </p>
            <p className="mt-0.5 text-xs text-zinc-500">
              Automated checks ({suitePassRate}%)
            </p>
          </a>
          <a
            href={ciStatus?.htmlUrl ?? QA_PROFILE.ciWorkflowUrl}
            target="_blank"
            rel="noreferrer"
            className="px-4 py-3.5 transition-colors hover:bg-zinc-50 sm:px-5 sm:py-4"
          >
            <p
              className={`font-mono-num text-2xl font-bold tracking-tight ${
                ciStatus?.conclusion === 'failure'
                  ? 'text-red-600'
                  : ciStatus?.conclusion === 'success'
                    ? 'text-emerald-700'
                    : 'text-zinc-900'
              }`}
            >
              {ciStatus
                ? ciStatus.conclusion === 'success'
                  ? 'Passing'
                  : ciStatus.conclusion === 'failure'
                    ? 'Failing'
                    : 'Check'
                : 'CI Live'}
            </p>
            <p className="mt-0.5 text-xs text-zinc-500">
              {ciStatus?.runNumber
                ? `GitHub Actions run #${ciStatus.runNumber}`
                : 'GitHub Actions workflow'}
            </p>
          </a>
        </section>

        <section
          id="portfolio-filters"
          aria-label="Filter projects"
          className="mt-10 flex flex-col gap-4 border-y border-zinc-200 py-5 lg:flex-row lg:items-center lg:justify-between scroll-mt-20"
        >
          <div
            role="tablist"
            aria-label="Filter by React topic"
            className="flex flex-wrap items-center gap-1.5 rounded-lg bg-zinc-100 p-1"
          >
            {TOPIC_GROUPS.map((group) => {
              const active = activeGroup === group;
              return (
                <button
                  key={group}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setActiveGroup(group)}
                  className={`whitespace-nowrap shrink-0 cursor-pointer rounded-md px-3 py-1.5 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
                    active
                      ? 'bg-white text-zinc-900 shadow-xs'
                      : 'text-zinc-600 hover:text-zinc-900'
                  }`}
                >
                  {group}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-4">
            <div className="relative w-full sm:w-72">
              <label htmlFor="project-search" className="sr-only">
                Search projects
              </label>
              <input
                id="project-search"
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by title or hook..."
                className="w-full rounded-lg border border-zinc-200 bg-white px-3.5 py-2 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-blue-600 focus:outline-none focus:ring-2 focus-visible:ring-blue-600"
              />
            </div>
            <span
              data-testid="project-count"
              className="font-mono-num whitespace-nowrap shrink-0 text-xs text-zinc-500"
            >
              {filteredProjects.length} of {PORTFOLIO_PROJECTS.length}
            </span>
          </div>
        </section>

        {filteredProjects.length === 0 ? (
          <section
            data-testid="empty-state"
            className="mt-12 rounded-xl border border-zinc-200 bg-white p-12 text-center"
          >
            <h2 className="text-lg font-semibold text-zinc-900">
              No matching projects
            </h2>
            <p className="mt-2 text-sm text-zinc-600">
              Try clearing your search query or switching back to all topic
              groups.
            </p>
            <button
              type="button"
              onClick={handleResetFilters}
              className="mt-6 cursor-pointer rounded-lg bg-zinc-900 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-blue-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
            >
              Reset filters
            </button>
          </section>
        ) : (
          <section
            aria-label="Project gallery"
            data-testid="project-grid"
            className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3"
          >
            {filteredProjects.map((project) => (
              <ProjectCard
                key={project.slug}
                project={project}
                onLaunch={handleLaunchProject}
              />
            ))}
          </section>
        )}

        <HowITestSection
          onLaunchProject={(slug) => {
            const match = PORTFOLIO_PROJECTS.find((p) => p.slug === slug);
            if (match) handleLaunchProject(match, { openQaNotes: true });
          }}
        />
      </main>

      <footer className="border-t border-zinc-200 bg-white py-6">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-6 text-xs text-zinc-500">
          <span>
            {QA_PROFILE.name} · {QA_PROFILE.role} · {QA_PROFILE.subtitle}
          </span>
          <div className="flex flex-wrap items-center gap-4">
            <a
              href={QA_PROFILE.contactHref}
              className="hover:text-zinc-900 hover:underline"
            >
              {QA_PROFILE.contactEmail}
            </a>
            <a
              href={QA_PROFILE.githubUrl}
              target="_blank"
              rel="noreferrer"
              className="hover:text-zinc-900 hover:underline"
            >
              GitHub
            </a>
            <span className="font-mono-num">
              {PORTFOLIO_PROJECTS.length} Projects · {suiteTotal} Checks
            </span>
          </div>
        </div>
      </footer>

      <ProjectRunnerModal
        project={selectedProject}
        initialShowQaNotes={openQaNotesOnLaunch}
        onClose={() => {
          setSelectedProject(null);
          setOpenQaNotesOnLaunch(false);
        }}
        onNavigate={handleNavigateModal}
      />

      <RecruiterContactModal
        isOpen={contactModalOpen}
        onClose={() => setContactModalOpen(false)}
      />
    </div>
  );
}

export default App;
