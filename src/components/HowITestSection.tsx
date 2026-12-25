import { useMemo, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { FaExternalLinkAlt, FaSearch, FaTimes } from 'react-icons/fa';
import {
  AUDIT_BUGS,
  BUG_SEVERITIES,
  BugSeverity,
  getTestSuiteTotals,
  QA_PROFILE,
  TEST_METRICS_CHART_DATA,
  TEST_SUITE_REPORT,
  TestSuiteKey,
  TestSuiteSummary,
} from '../data/qaAudit';
import { useCiStatus } from '../hooks/useCiStatus';

type ChartMode = 'tests' | 'rate' | 'defects';

interface HowITestSectionProps {
  onLaunchProject?: (slug: string) => void;
}

const SEVERITY_STYLE: Record<BugSeverity, string> = {
  Critical: 'bg-red-50 text-red-700 border-red-200',
  High: 'bg-amber-50 text-amber-800 border-amber-200',
  Medium: 'bg-blue-50 text-blue-700 border-blue-200',
  Low: 'bg-zinc-100 text-zinc-700 border-zinc-200',
};

const SEVERITY_DOT: Record<BugSeverity, string> = {
  Critical: 'bg-red-500',
  High: 'bg-amber-500',
  Medium: 'bg-blue-500',
  Low: 'bg-zinc-400',
};

interface ChartPoint {
  key: TestSuiteKey;
  suite: string;
  fullSuite: string;
  passed: number;
  total: number;
  passRate: number;
  runner: string;
  appCount: number;
  Critical: number;
  High: number;
  Medium: number;
  Low: number;
  defectTotal: number;
}

const CHART_MODES: { key: ChartMode; label: string }[] = [
  { key: 'tests', label: 'Tests' },
  { key: 'rate', label: 'Pass %' },
  { key: 'defects', label: 'Defects' },
];

const SEVERITY_FILL: Record<BugSeverity, string> = {
  Critical: '#ef4444',
  High: '#f59e0b',
  Medium: '#3b82f6',
  Low: '#a1a1aa',
};

function CustomChartTooltip({
  active,
  payload,
  mode,
}: {
  active?: boolean;
  payload?: Array<{ payload: ChartPoint }>;
  mode: ChartMode;
}) {
  if (!active || !payload || payload.length === 0) return null;
  const item = payload[0].payload;

  return (
    <div className="rounded-lg border border-zinc-200 bg-white px-3 py-2.5 text-xs shadow-lg">
      <p className="font-semibold text-zinc-900">{item.fullSuite}</p>
      {mode === 'defects' ? (
        <div className="mt-1 space-y-0.5 font-mono-num text-[11px]">
          <p className="font-semibold text-zinc-800">
            {item.defectTotal} fixed {item.defectTotal === 1 ? 'defect' : 'defects'}
          </p>
          {BUG_SEVERITIES.map((sev) =>
            item[sev] > 0 ? (
              <p key={sev} className="flex items-center justify-between gap-4 text-zinc-600">
                <span className="flex items-center gap-1.5">
                  <span
                    className="inline-block h-2 w-2 rounded-full"
                    style={{ backgroundColor: SEVERITY_FILL[sev] }}
                  />
                  {sev}
                </span>
                <span>{item[sev]}</span>
              </p>
            ) : null
          )}
        </div>
      ) : (
        <p className="mt-1 font-mono-num text-emerald-700">
          {item.passed}/{item.total} passed ({item.passRate}%)
        </p>
      )}
      <p className="mt-0.5 text-zinc-500">{item.runner}</p>
      <p className="mt-1 text-[11px] text-blue-600">
        {item.appCount > 0
          ? `Click bar to filter defects (${item.appCount} apps)`
          : 'Click bar to highlight suite report'}
      </p>
    </div>
  );
}

export function HowITestSection({ onLaunchProject }: HowITestSectionProps) {
  const [chartMode, setChartMode] = useState<ChartMode>('tests');
  const [selectedSuiteKey, setSelectedSuiteKey] = useState<TestSuiteKey | null>(null);
  const [selectedSeverity, setSelectedSeverity] = useState<'All' | BugSeverity>('All');
  const [bugSearch, setBugSearch] = useState('');
  const ciStatus = useCiStatus();

  const { passed: totalPassed, total: totalChecks, passRate: totalPassRate } =
    getTestSuiteTotals();

  const selectedSuite = useMemo(
    () => TEST_SUITE_REPORT.find((item) => item.key === selectedSuiteKey) ?? null,
    [selectedSuiteKey]
  );

  const chartData = useMemo<ChartPoint[]>(() => {
    const query = bugSearch.trim().toLowerCase();
    return TEST_METRICS_CHART_DATA.map((entry) => {
      const counts: Record<BugSeverity, number> = {
        Critical: 0,
        High: 0,
        Medium: 0,
        Low: 0,
      };
      for (const bug of AUDIT_BUGS) {
        if (bug.suiteKey !== entry.key) continue;
        if (selectedSeverity !== 'All' && bug.severity !== selectedSeverity) continue;
        if (query) {
          const haystack = `${bug.app} ${bug.stepsToReproduce} ${bug.expected} ${bug.actual} ${bug.severity}`.toLowerCase();
          if (!haystack.includes(query)) continue;
        }
        counts[bug.severity] += 1;
      }
      const defectTotal = counts.Critical + counts.High + counts.Medium + counts.Low;
      return {
        ...entry,
        ...counts,
        defectTotal,
      };
    });
  }, [bugSearch, selectedSeverity]);

  const severityCounts = useMemo(() => {
    const counts: Record<BugSeverity, number> = {
      Critical: 0,
      High: 0,
      Medium: 0,
      Low: 0,
    };
    for (const bug of AUDIT_BUGS) {
      counts[bug.severity] += 1;
    }
    return counts;
  }, []);

  const filteredBugs = useMemo(() => {
    const query = bugSearch.trim().toLowerCase();
    return AUDIT_BUGS.filter((bug) => {
      if (selectedSeverity !== 'All' && bug.severity !== selectedSeverity) {
        return false;
      }
      if (selectedSuite) {
        if (selectedSuite.appSlugs.length === 0) {
          return false;
        }
        const matchesSuiteApp = bug.appSlugs.some((slug) =>
          selectedSuite.appSlugs.includes(slug)
        );
        if (!matchesSuiteApp) return false;
      }
      if (query) {
        const haystack = `${bug.app} ${bug.stepsToReproduce} ${bug.expected} ${bug.actual} ${bug.severity}`.toLowerCase();
        if (!haystack.includes(query)) return false;
      }
      return true;
    });
  }, [bugSearch, selectedSeverity, selectedSuite]);

  const hasActiveFilters =
    selectedSuiteKey !== null ||
    selectedSeverity !== 'All' ||
    bugSearch.trim().length > 0;

  const handleBarSelect = (key: TestSuiteKey) => {
    setSelectedSuiteKey((current) => (current === key ? null : key));
  };

  const handleResetFilters = () => {
    setSelectedSuiteKey(null);
    setSelectedSeverity('All');
    setBugSearch('');
  };

  return (
    <section
      id="how-i-test"
      aria-labelledby="how-i-test-heading"
      className="mt-16 border-t border-zinc-200 pt-14 scroll-mt-20"
    >
      <div className="max-w-3xl">
        <p className="text-sm font-medium text-blue-600">
          QA Process, Defect Audit &amp; Automated Report
        </p>
        <h2
          id="how-i-test-heading"
          className="mt-2 text-2xl font-bold tracking-tight text-zinc-900 sm:text-3xl"
        >
          How I test
        </h2>
        <p className="mt-3 text-sm leading-relaxed text-zinc-600 sm:text-base">
          Every application in this portfolio was audited both by reading its React state and
          effect code and by exercising live desktop, mobile (390px), and static production
          builds. Click any chart bar or severity filter below to drill into the real defects
          found and fixed.
        </p>
      </div>

      <div className="mt-8 grid grid-cols-1 gap-4 md:grid-cols-3">
        <div className="rounded-xl border border-zinc-200 bg-white p-5">
          <p className="font-mono-num text-xs font-medium text-zinc-500">
            01 · Manual &amp; Exploratory Audit
          </p>
          <h3 className="mt-2 text-base font-semibold text-zinc-900">
            Static Build, Edge States &amp; A11y
          </h3>
          <p className="mt-2 text-sm leading-relaxed text-zinc-600">
            Checked static <code className="text-xs">dist/</code> parity vs Vite proxy, missing
            API keys, HTTP 4xx/5xx paths, loading locks, mobile overflow, and screen-reader labels.
          </p>
        </div>

        <div className="rounded-xl border border-zinc-200 bg-white p-5">
          <p className="font-mono-num text-xs font-medium text-zinc-500">
            02 · Automated Test Architecture
          </p>
          <h3 className="mt-2 text-base font-semibold text-zinc-900">
            Python + Playwright + Pytest POM
          </h3>
          <p className="mt-2 text-sm leading-relaxed text-zinc-600">
            Built Page Objects under <code className="text-xs">/tests</code> covering all 23 apps
            and the gallery shell, mocking external APIs via <code className="text-xs">page.route</code>{' '}
            and asserting zero uncaught page errors.
          </p>
        </div>

        <div className="rounded-xl border border-zinc-200 bg-white p-5">
          <p className="font-mono-num text-xs font-medium text-zinc-500">
            03 · CI Quality Gate
          </p>
          <h3 className="mt-2 text-base font-semibold text-zinc-900">
            GitHub Actions + HTML Report
          </h3>
          <p className="mt-2 text-sm leading-relaxed text-zinc-600">
            Every push runs <code className="text-xs">tsc --noEmit</code>,{' '}
            <code className="text-xs">npm test</code>, <code className="text-xs">vite build</code>,
            and all 26 headless Chromium tests, archiving a self-contained HTML report.
          </p>
        </div>
      </div>

      {/* Side-by-side Metrics Chart + Filterable Defect Table */}
      <div className="mt-10 grid grid-cols-1 gap-6 xl:grid-cols-12 xl:items-start">
        {/* Left Card: Interactive Recharts Breakdown */}
        <div className="rounded-xl border border-zinc-200 bg-white p-5 sm:p-6 xl:col-span-5">
          <div className="flex flex-wrap items-start justify-between gap-2 border-b border-zinc-100 pb-4">
            <div>
              <h3 className="text-base font-semibold text-zinc-900 sm:text-lg">
                Test Coverage Breakdown
              </h3>
              <p className="mt-1 text-xs text-zinc-500">
                {chartMode === 'defects'
                  ? 'Fixed defects stacked by severity (synced with filters)'
                  : chartMode === 'rate'
                    ? 'Suite pass rates across all 23 apps and gallery checks'
                    : 'Click any bar to drill down into that suite\'s defects'}
              </p>
            </div>
            <span className="font-mono-num rounded-md bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700">
              {totalPassed}/{totalChecks} ({totalPassRate}%)
            </span>
          </div>

          <div
            role="group"
            aria-label="Chart metric view"
            className="mt-4 inline-flex rounded-lg bg-zinc-100 p-1"
          >
            {CHART_MODES.map((option) => {
              const active = chartMode === option.key;
              return (
                <button
                  key={option.key}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setChartMode(option.key)}
                  className={`cursor-pointer rounded-md px-3 py-1 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
                    active
                      ? 'bg-white text-zinc-900 shadow-xs'
                      : 'text-zinc-600 hover:text-zinc-900'
                  }`}
                >
                  {option.label}
                </button>
              );
            })}
          </div>

          <div className="mt-3 h-64 w-full" data-testid="coverage-chart-container" data-chart-mode={chartMode}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={chartData}
                margin={{ top: 8, right: 8, left: chartMode === 'rate' ? -14 : -24, bottom: 24 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#f4f4f5" vertical={false} />
                <XAxis
                  dataKey="suite"
                  tick={{ fontSize: 10.5, fill: '#52525b' }}
                  tickLine={false}
                  axisLine={{ stroke: '#e4e4e7' }}
                  interval={0}
                  angle={-24}
                  textAnchor="end"
                  height={56}
                />
                <YAxis
                  domain={chartMode === 'rate' ? [0, 100] : chartMode === 'defects' ? [0, 'auto'] : [0, 10]}
                  allowDecimals={false}
                  tickFormatter={(value) => (chartMode === 'rate' ? `${value}%` : String(value))}
                  tick={{ fontSize: 11, fill: '#71717a' }}
                  tickLine={false}
                  axisLine={false}
                />
                <Tooltip
                  cursor={{ fill: '#f4f4f5' }}
                  content={<CustomChartTooltip mode={chartMode} />}
                />
                {chartMode === 'defects' ? (
                  BUG_SEVERITIES.map((sev, idx) => (
                    <Bar
                      key={sev}
                      dataKey={sev}
                      stackId="defects"
                      fill={SEVERITY_FILL[sev]}
                      radius={idx === BUG_SEVERITIES.length - 1 ? [4, 4, 0, 0] : [0, 0, 0, 0]}
                      className="cursor-pointer"
                      onClick={(barData) => {
                        const key = (barData?.payload as ChartPoint | undefined)?.key;
                        if (key) handleBarSelect(key);
                      }}
                    >
                      {chartData.map((entry) => {
                        const dimmed =
                          selectedSuiteKey !== null && selectedSuiteKey !== entry.key;
                        return (
                          <Cell
                            key={`${sev}-${entry.key}`}
                            fill={SEVERITY_FILL[sev]}
                            fillOpacity={dimmed ? 0.3 : 1}
                            className="cursor-pointer transition-opacity hover:opacity-85"
                          />
                        );
                      })}
                    </Bar>
                  ))
                ) : (
                  <Bar
                    dataKey={chartMode === 'rate' ? 'passRate' : 'passed'}
                    radius={[6, 6, 0, 0]}
                    className="cursor-pointer"
                    onClick={(barData) => {
                      const key = (barData?.payload as ChartPoint | undefined)?.key;
                      if (key) handleBarSelect(key);
                    }}
                  >
                    {chartData.map((entry) => {
                      const isSelected = selectedSuiteKey === entry.key;
                      const activeColor = chartMode === 'rate' ? '#059669' : '#2563eb';
                      const fill =
                        selectedSuiteKey === null || isSelected
                          ? activeColor
                          : '#cbd5e1';
                      return (
                        <Cell
                          key={entry.key}
                          fill={fill}
                          className="cursor-pointer transition-opacity hover:opacity-85"
                        />
                      );
                    })}
                  </Bar>
                )}
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Drill-down suite selector chips for keyboard / touch accessibility */}
          <div
            role="group"
            aria-label="Filter defects by test suite"
            className="mt-2 flex flex-wrap gap-1.5"
          >
            {TEST_SUITE_REPORT.map((suite) => {
              const active = selectedSuiteKey === suite.key;
              return (
                <button
                  key={suite.key}
                  type="button"
                  aria-pressed={active}
                  onClick={() => handleBarSelect(suite.key)}
                  className={`cursor-pointer rounded-md border px-2 py-1 text-[11px] font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
                    active
                      ? 'border-blue-600 bg-blue-50 text-blue-700'
                      : 'border-zinc-200 bg-zinc-50 text-zinc-600 hover:border-zinc-300 hover:text-zinc-900'
                  }`}
                >
                  {suite.shortLabel}
                </button>
              );
            })}
          </div>

          {selectedSuite ? (
            <div
              data-testid="suite-drilldown-panel"
              className="mt-4 rounded-lg border border-blue-200 bg-blue-50/60 p-3.5 text-xs"
            >
              <div className="flex items-start justify-between gap-2">
                <p className="font-semibold text-zinc-900">{selectedSuite.suite}</p>
                <button
                  type="button"
                  onClick={() => setSelectedSuiteKey(null)}
                  aria-label="Clear suite filter"
                  className="cursor-pointer text-zinc-500 hover:text-zinc-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 rounded"
                >
                  <FaTimes className="h-3 w-3" />
                </button>
              </div>
              <p className="mt-1 font-mono-num text-[11px] text-blue-700">
                {selectedSuite.testFile}
              </p>
              <p className="mt-1.5 leading-relaxed text-zinc-700">
                {selectedSuite.scope}
              </p>
            </div>
          ) : (
            <div className="mt-4 grid grid-cols-2 gap-2 border-t border-zinc-100 pt-4 sm:grid-cols-4">
              {BUG_SEVERITIES.map((sev) => (
                <button
                  key={sev}
                  type="button"
                  onClick={() =>
                    setSelectedSeverity((cur) => (cur === sev ? 'All' : sev))
                  }
                  className="flex cursor-pointer items-center justify-between rounded-lg border border-zinc-200 bg-zinc-50/70 px-2.5 py-2 text-left text-xs transition-colors hover:border-zinc-300 hover:bg-zinc-100/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
                >
                  <span className="flex items-center gap-1.5 text-zinc-600">
                    <span className={`h-2 w-2 rounded-full ${SEVERITY_DOT[sev]}`} />
                    {sev}
                  </span>
                  <span className="font-mono-num font-semibold text-zinc-900">
                    {severityCounts[sev]}
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Right Card: Filterable Defects Table */}
        <div className="rounded-xl border border-zinc-200 bg-white xl:col-span-7">
          <div className="space-y-3 border-b border-zinc-200 p-5">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h3 className="text-base font-semibold text-zinc-900 sm:text-lg">
                Defects Found &amp; Fixed
              </h3>
              <span
                data-testid="bug-filter-count"
                className="font-mono-num text-xs text-zinc-500"
              >
                {filteredBugs.length} of {AUDIT_BUGS.length} issues
              </span>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div
                role="group"
                aria-label="Filter defects by severity"
                className="flex flex-wrap items-center gap-1.5"
              >
                {(['All', ...BUG_SEVERITIES] as const).map((sev) => {
                  const active = selectedSeverity === sev;
                  const count = sev === 'All' ? AUDIT_BUGS.length : severityCounts[sev];
                  return (
                    <button
                      key={sev}
                      type="button"
                      aria-pressed={active}
                      onClick={() => setSelectedSeverity(sev)}
                      className={`cursor-pointer rounded-md border px-2.5 py-1 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
                        active
                          ? 'border-zinc-900 bg-zinc-900 text-white'
                          : 'border-zinc-200 bg-white text-zinc-600 hover:border-zinc-300 hover:text-zinc-900'
                      }`}
                    >
                      {sev}{' '}
                      <span
                        className={`font-mono-num ml-0.5 ${
                          active ? 'text-zinc-300' : 'text-zinc-400'
                        }`}
                      >
                        {count}
                      </span>
                    </button>
                  );
                })}
              </div>

              <div className="relative w-full sm:w-52">
                <label htmlFor="bug-search" className="sr-only">
                  Filter defects
                </label>
                <FaSearch
                  aria-hidden="true"
                  className="pointer-events-none absolute left-3 top-1/2 h-3 w-3 -translate-y-1/2 text-zinc-400"
                />
                <input
                  id="bug-search"
                  type="search"
                  value={bugSearch}
                  onChange={(e) => setBugSearch(e.target.value)}
                  placeholder="Filter app or bug..."
                  className="w-full rounded-lg border border-zinc-200 bg-zinc-50/70 py-1.5 pl-8 pr-3 text-xs text-zinc-900 placeholder:text-zinc-400 focus:border-blue-600 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600"
                />
              </div>
            </div>

            {hasActiveFilters && (
              <div className="flex flex-wrap items-center gap-2 pt-1 text-xs">
                {selectedSuite && (
                  <span className="inline-flex items-center gap-1.5 rounded border border-blue-200 bg-blue-50 px-2 py-0.5 text-blue-700">
                    Suite: {selectedSuite.shortLabel}
                    <button
                      type="button"
                      onClick={() => setSelectedSuiteKey(null)}
                      aria-label="Remove suite filter"
                      className="cursor-pointer hover:text-blue-950"
                    >
                      <FaTimes className="h-2.5 w-2.5" />
                    </button>
                  </span>
                )}
                <button
                  type="button"
                  onClick={handleResetFilters}
                  className="cursor-pointer font-medium text-zinc-500 underline-offset-2 hover:text-zinc-900 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 rounded"
                >
                  Reset filters
                </button>
              </div>
            )}
          </div>

          {filteredBugs.length === 0 ? (
            <div className="px-6 py-10 text-center">
              <p className="text-sm font-medium text-zinc-900">
                No defect rows match the current filter
              </p>
              <p className="mt-1 text-xs text-zinc-500">
                {selectedSuite && selectedSuite.appSlugs.length === 0
                  ? `${selectedSuite.shortLabel} checks the gallery shell and catalog utilities rather than individual app defects.`
                  : 'Try clearing the search query or switching back to all severities.'}
              </p>
              <button
                type="button"
                onClick={handleResetFilters}
                className="mt-4 cursor-pointer rounded-lg bg-zinc-900 px-3.5 py-1.5 text-xs font-medium text-white transition-colors hover:bg-blue-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
              >
                Show all {AUDIT_BUGS.length} defects
              </button>
            </div>
          ) : (
            <div className="max-h-[460px] overflow-auto">
              <table className="w-full min-w-[520px] border-collapse text-left text-xs md:min-w-0">
                <thead className="sticky top-0 z-10 bg-zinc-50/95 backdrop-blur-xs">
                  <tr className="border-b border-zinc-200 text-[11px] font-semibold uppercase tracking-wide text-zinc-500">
                    <th scope="col" className="w-[104px] px-3.5 py-2.5">App</th>
                    <th scope="col" className="px-3 py-2.5">Actual Defect</th>
                    <th scope="col" className="w-[165px] px-3 py-2.5">Expected</th>
                    <th scope="col" className="w-[88px] px-3.5 py-2.5 text-right">Severity</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-100">
                  {filteredBugs.map((bug) => {
                    const singleSlug = bug.appSlugs.length === 1 ? bug.appSlugs[0] : null;
                    return (
                      <tr key={bug.id} className="align-top hover:bg-zinc-50/70">
                        <td className="px-3.5 py-3 font-mono-num">
                          {singleSlug && onLaunchProject ? (
                            <button
                              type="button"
                              onClick={() => onLaunchProject(singleSlug)}
                              className="inline-flex cursor-pointer items-center gap-1 font-medium text-blue-600 hover:text-blue-800 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 rounded text-left"
                            >
                              {bug.app}
                              <FaExternalLinkAlt className="h-2.5 w-2.5 shrink-0 opacity-70" />
                            </button>
                          ) : (
                            <span className="font-medium text-zinc-900">{bug.app}</span>
                          )}
                        </td>
                        <td className="px-3 py-3 leading-relaxed text-zinc-700">
                          <p>{bug.actual}</p>
                          <p className="mt-1 text-[11px] leading-snug text-zinc-400">
                            Repro: {bug.stepsToReproduce}
                          </p>
                        </td>
                        <td className="px-3 py-3 leading-relaxed text-zinc-600">
                          {bug.expected}
                        </td>
                        <td className="px-3.5 py-3 text-right whitespace-nowrap">
                          <span
                            className={`inline-block rounded border px-2 py-0.5 text-[11px] font-medium ${SEVERITY_STYLE[bug.severity]}`}
                          >
                            {bug.severity}
                          </span>
                          <p className="mt-1.5 text-[11px] font-medium text-emerald-700">
                            {bug.status}
                          </p>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* Automated Test Report Card */}
      <div className="mt-8 rounded-xl border border-zinc-200 bg-white p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-zinc-100 pb-4">
          <div>
            <div className="flex flex-wrap items-center gap-2.5">
              <h3 className="text-base font-semibold text-zinc-900 sm:text-lg">
                Automated Test Report ({totalPassed} / {totalChecks} Local Verified)
              </h3>
              {ciStatus && (
                <a
                  href={ciStatus.htmlUrl}
                  target="_blank"
                  rel="noreferrer"
                  className={`inline-flex items-center gap-1.5 rounded-md border px-2 py-0.5 font-mono-num text-[11px] font-semibold transition-colors ${
                    ciStatus.conclusion === 'failure'
                      ? 'border-red-200 bg-red-50 text-red-700 hover:bg-red-100/70'
                      : ciStatus.conclusion === 'success'
                        ? 'border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100/70'
                        : 'border-amber-200 bg-amber-50 text-amber-800 hover:bg-amber-100/70'
                  }`}
                >
                  <span
                    className={`h-1.5 w-1.5 rounded-full ${
                      ciStatus.conclusion === 'failure'
                        ? 'bg-red-500'
                        : ciStatus.conclusion === 'success'
                          ? 'bg-emerald-500'
                          : 'bg-amber-500'
                    }`}
                  />
                  CI #{ciStatus.runNumber}: {ciStatus.conclusion}
                </a>
              )}
            </div>
            <p className="mt-1 text-xs text-zinc-500">
              Verified against production static build (dist/) with mocked external APIs
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <a
              href={ciStatus?.htmlUrl ?? QA_PROFILE.ciWorkflowUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center rounded-lg border border-zinc-200 bg-white px-3.5 py-2 text-xs font-medium text-zinc-700 transition-colors hover:border-zinc-300 hover:text-zinc-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
            >
              GitHub Actions
            </a>
            <a
              href="/qa-report.html"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center rounded-lg bg-zinc-900 px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-blue-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
            >
              Open HTML Test Report
            </a>
          </div>
        </div>

        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[600px] border-collapse text-left text-xs sm:text-sm">
            <thead>
              <tr className="border-b border-zinc-200 text-xs font-semibold uppercase tracking-wide text-zinc-500">
                <th scope="col" className="py-2.5 pr-4">Suite</th>
                <th scope="col" className="py-2.5 pr-4">Runner</th>
                <th scope="col" className="py-2.5 pr-4">Verified Scope</th>
                <th scope="col" className="py-2.5 text-right">Result</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100">
              {TEST_SUITE_REPORT.map((row: TestSuiteSummary) => {
                const isSelected = selectedSuiteKey === row.key;
                return (
                  <tr
                    key={row.suite}
                    onClick={() => handleBarSelect(row.key)}
                    className={`cursor-pointer transition-colors ${
                      isSelected ? 'bg-blue-50/70' : 'hover:bg-zinc-50'
                    }`}
                  >
                    <td className="py-2.5 pr-4 font-medium text-zinc-900">{row.suite}</td>
                    <td className="py-2.5 pr-4 font-mono-num text-xs text-zinc-500 whitespace-nowrap">
                      {row.runner}
                    </td>
                    <td className="py-2.5 pr-4 text-zinc-600">{row.scope}</td>
                    <td className="py-2.5 text-right font-mono-num font-semibold text-emerald-700 whitespace-nowrap">
                      {row.passed}/{row.total} passed
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
