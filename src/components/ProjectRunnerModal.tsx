import { useEffect, useState } from 'react';
import { FaClipboardCheck, FaDesktop, FaMobileAlt, FaRedo, FaTimes } from 'react-icons/fa';
import { PortfolioProject } from '../data/projects';
import { BugSeverity, getBugsForApp, getSuiteForApp } from '../data/qaAudit';
import { formatProjectNumber } from '../utils/filterProjects';

interface ProjectRunnerModalProps {
  project: PortfolioProject | null;
  initialShowQaNotes?: boolean;
  onClose: () => void;
  onNavigate: (direction: 'prev' | 'next') => void;
}

type ViewportMode = 'desktop' | 'mobile';

const SEVERITY_STYLE: Record<BugSeverity, string> = {
  Critical: 'bg-red-50 text-red-700 border-red-200',
  High: 'bg-amber-50 text-amber-800 border-amber-200',
  Medium: 'bg-blue-50 text-blue-700 border-blue-200',
  Low: 'bg-zinc-100 text-zinc-700 border-zinc-200',
};

export function ProjectRunnerModal({
  project,
  initialShowQaNotes = false,
  onClose,
  onNavigate,
}: ProjectRunnerModalProps) {
  const [reloadNonce, setReloadNonce] = useState(0);
  const [viewportMode, setViewportMode] = useState<ViewportMode>('desktop');
  const [qaNotesOpen, setQaNotesOpen] = useState(initialShowQaNotes);

  useEffect(() => {
    if (project) {
      setQaNotesOpen(initialShowQaNotes);
    } else {
      setQaNotesOpen(false);
    }
  }, [project?.slug, initialShowQaNotes]);

  useEffect(() => {
    if (!project) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
        return;
      }
      const tag = (event.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (event.key === 'ArrowLeft') {
        onNavigate('prev');
      } else if (event.key === 'ArrowRight') {
        onNavigate('next');
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [project, onClose, onNavigate]);

  if (!project) return null;

  const projectUrl = `/projects/${project.slug}/index.html`;
  const appBugs = getBugsForApp(project.slug);
  const appSuite = getSuiteForApp(project.slug);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="runner-project-title"
      className="fixed inset-0 z-50 flex flex-col bg-zinc-950/75 p-2 backdrop-blur-xs sm:p-5"
    >
      <div className="mx-auto flex h-full w-full max-w-6xl flex-col overflow-hidden rounded-xl border border-zinc-200 bg-white shadow-2xl">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-zinc-200 bg-white px-3 py-2.5 sm:gap-3 sm:px-5 sm:py-3">
          <div className="flex min-w-0 items-center gap-2.5">
            <span className="font-mono-num text-xs font-semibold text-blue-600 sm:text-sm">
              {formatProjectNumber(project.number)}
            </span>
            <h2
              id="runner-project-title"
              className="truncate text-sm font-semibold text-zinc-900 sm:text-base"
            >
              {project.title}
            </h2>
            <span className="hidden lg:inline text-xs text-zinc-500">
              {project.topic}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-1.5 sm:gap-2 shrink-0">
            <div
              role="group"
              aria-label="Preview viewport"
              className="hidden sm:inline-flex items-center rounded-lg border border-zinc-200 bg-zinc-100 p-0.5"
            >
              <button
                type="button"
                aria-pressed={viewportMode === 'desktop'}
                onClick={() => setViewportMode('desktop')}
                className={`inline-flex cursor-pointer items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
                  viewportMode === 'desktop'
                    ? 'bg-white text-zinc-900 shadow-xs'
                    : 'text-zinc-600 hover:text-zinc-900'
                }`}
              >
                <FaDesktop className="h-3 w-3" />
                Desktop
              </button>
              <button
                type="button"
                aria-pressed={viewportMode === 'mobile'}
                onClick={() => setViewportMode('mobile')}
                className={`inline-flex cursor-pointer items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
                  viewportMode === 'mobile'
                    ? 'bg-white text-zinc-900 shadow-xs'
                    : 'text-zinc-600 hover:text-zinc-900'
                }`}
              >
                <FaMobileAlt className="h-3 w-3" />
                390px
              </button>
            </div>

            <button
              type="button"
              aria-expanded={qaNotesOpen}
              onClick={() => setQaNotesOpen((open) => !open)}
              className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
                qaNotesOpen
                  ? 'border-blue-600 bg-blue-50 text-blue-700'
                  : 'border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-50'
              }`}
            >
              <FaClipboardCheck className="h-3 w-3" />
              QA Notes
              {appBugs.length > 0 && (
                <span className="font-mono-num rounded bg-zinc-100 px-1.5 py-0.5 text-[10px] font-semibold text-zinc-800">
                  {appBugs.length}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => onNavigate('prev')}
              aria-label="Previous project"
              className="cursor-pointer rounded-lg border border-zinc-200 bg-white px-2.5 py-1.5 text-xs font-medium text-zinc-700 transition-colors hover:bg-zinc-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
            >
              Prev
            </button>
            <button
              type="button"
              onClick={() => onNavigate('next')}
              aria-label="Next project"
              className="cursor-pointer rounded-lg border border-zinc-200 bg-white px-2.5 py-1.5 text-xs font-medium text-zinc-700 transition-colors hover:bg-zinc-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
            >
              Next
            </button>
            <button
              type="button"
              onClick={() => setReloadNonce((n) => n + 1)}
              aria-label="Reload current project"
              className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-zinc-200 bg-white px-2.5 py-1.5 text-xs font-medium text-zinc-700 transition-colors hover:bg-zinc-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
            >
              <FaRedo className="h-3 w-3" />
              <span className="hidden md:inline">Reload</span>
            </button>
            <a
              href={projectUrl}
              target="_blank"
              rel="noreferrer"
              className="hidden lg:inline-block rounded-lg border border-zinc-200 bg-white px-2.5 py-1.5 text-xs font-medium text-zinc-700 transition-colors hover:bg-zinc-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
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

        <div className="relative flex min-h-0 flex-1 overflow-hidden bg-zinc-100">
          <div
            className={`flex min-w-0 flex-1 items-stretch justify-center overflow-auto ${
              viewportMode === 'mobile' ? 'p-4 sm:p-6' : ''
            }`}
          >
            <div
              data-testid="runner-viewport-frame"
              data-viewport-mode={viewportMode}
              className={
                viewportMode === 'mobile'
                  ? 'h-full w-[390px] max-w-full overflow-hidden rounded-2xl border border-zinc-300 bg-white shadow-lg'
                  : 'h-full w-full bg-white'
              }
            >
              <iframe
                key={`${project.slug}-${reloadNonce}`}
                title={`${project.title} live preview`}
                src={projectUrl}
                className="h-full w-full border-0 bg-white"
              />
            </div>
          </div>

          {qaNotesOpen && (
            <aside
              data-testid="qa-notes-drawer"
              aria-label="QA Notes for this project"
              className="absolute inset-y-0 right-0 z-10 flex w-full max-w-sm flex-col border-l border-zinc-200 bg-white shadow-xl md:static md:w-80 lg:w-96 md:shadow-none"
            >
              <div className="flex items-center justify-between border-b border-zinc-200 px-4 py-3">
                <div>
                  <h3 className="text-sm font-semibold text-zinc-900">
                    QA Notes · {project.title}
                  </h3>
                  <p className="font-mono-num text-[11px] text-zinc-500">
                    {project.slug}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setQaNotesOpen(false)}
                  aria-label="Dismiss drawer"
                  className="cursor-pointer rounded-md p-1.5 text-zinc-400 hover:bg-zinc-100 hover:text-zinc-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
                >
                  <FaTimes className="h-3.5 w-3.5" />
                </button>
              </div>

              <div className="flex-1 space-y-5 overflow-y-auto p-4 text-xs">
                <div className="rounded-lg border border-zinc-200 bg-zinc-50 p-3.5">
                  <p className="font-semibold text-zinc-900">Automated Test Coverage</p>
                  {appSuite ? (
                    <>
                      <p className="mt-1 text-zinc-600">{appSuite.suite}</p>
                      <p className="mt-1.5 font-mono-num text-[11px] text-zinc-500">
                        {appSuite.testFile}
                      </p>
                      <p className="mt-2 font-mono-num font-semibold text-emerald-700">
                        Suite status: {appSuite.passed}/{appSuite.total} passing ({appSuite.passRate}%)
                      </p>
                    </>
                  ) : (
                    <p className="mt-1 text-zinc-600">
                      Covered in automated Playwright suite.
                    </p>
                  )}
                </div>

                {project.requiresApiKey && (
                  <div className="rounded-lg border border-amber-200 bg-amber-50 p-3.5 text-amber-900">
                    <p className="font-semibold">Optional API Key</p>
                    <p className="mt-1 leading-relaxed">
                      Live network calls require <code className="font-mono-num">{project.requiresApiKey}</code> in{' '}
                      <code className="font-mono-num">.env</code>. Playwright tests mock this endpoint including HTTP 401 handling.
                    </p>
                  </div>
                )}

                <div>
                  <h4 className="font-semibold text-zinc-900">
                    Defects Found &amp; Fixed ({appBugs.length})
                  </h4>
                  {appBugs.length === 0 ? (
                    <p className="mt-2 rounded-lg border border-zinc-200 bg-white p-3 leading-relaxed text-zinc-600">
                      No functional defects were reported for this app during the audit. Core flows and error boundaries are verified by automated tests.
                    </p>
                  ) : (
                    <ul className="mt-2 space-y-3">
                      {appBugs.map((bug) => (
                        <li
                          key={bug.id}
                          className="rounded-lg border border-zinc-200 bg-white p-3"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span
                              className={`inline-block rounded border px-1.5 py-0.5 text-[11px] font-medium ${SEVERITY_STYLE[bug.severity]}`}
                            >
                              {bug.severity}
                            </span>
                            <span className="font-medium text-emerald-700">
                              {bug.status}
                            </span>
                          </div>
                          <p className="mt-2 font-medium text-zinc-900">Actual defect</p>
                          <p className="mt-0.5 leading-relaxed text-zinc-600">
                            {bug.actual}
                          </p>
                          <p className="mt-2 font-medium text-zinc-900">Expected</p>
                          <p className="mt-0.5 leading-relaxed text-zinc-600">
                            {bug.expected}
                          </p>
                          <p className="mt-2 font-medium text-zinc-900">Repro steps</p>
                          <p className="mt-0.5 leading-relaxed text-zinc-600">
                            {bug.stepsToReproduce}
                          </p>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>

                <div>
                  <h4 className="font-semibold text-zinc-900">What Was Tested</h4>
                  <p className="mt-1 leading-relaxed text-zinc-600">
                    {project.summary} Verified concepts: {project.concepts.join(', ')}.
                  </p>
                </div>
              </div>
            </aside>
          )}
        </div>
      </div>
    </div>
  );
}
