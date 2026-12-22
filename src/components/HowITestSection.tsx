import { AUDIT_BUGS, BugSeverity, TEST_SUITE_REPORT, TEST_METRICS_CHART_DATA, TestSuiteSummary } from '../data/qaAudit';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';

const SEVERITY_STYLE: Record<BugSeverity, string> = {
  Critical: 'bg-red-50 text-red-700 border-red-200',
  High: 'bg-amber-50 text-amber-800 border-amber-200',
  Medium: 'bg-blue-50 text-blue-700 border-blue-200',
  Low: 'bg-zinc-100 text-zinc-700 border-zinc-200',
};

export function HowITestSection() {
  const totalPassed = TEST_SUITE_REPORT.reduce((acc: number, item: TestSuiteSummary) => acc + item.passed, 0);
  const totalChecks = TEST_SUITE_REPORT.reduce((acc: number, item: TestSuiteSummary) => acc + item.total, 0);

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
          builds. Below are the real defects found, fixed by severity, and covered with
          deterministic Playwright + Pytest automation.
        </p>
      </div>

      <div className="mt-8 grid grid-cols-1 gap-4 md:grid-cols-3">
        <div className="rounded-xl border border-zinc-200 bg-white p-5">
          <p className="font-mono-num text-xs font-medium text-zinc-500">01 · Manual &amp; Exploratory Audit</p>
          <h3 className="mt-2 text-base font-semibold text-zinc-900">
            Static Build, Edge States &amp; A11y
          </h3>
          <p className="mt-2 text-sm leading-relaxed text-zinc-600">
            Checked static <code className="text-xs">dist/</code> parity vs Vite proxy, missing
            API keys, HTTP 4xx/5xx paths, loading locks, mobile overflow, and screen-reader labels.
          </p>
        </div>

        <div className="rounded-xl border border-zinc-200 bg-white p-5">
          <p className="font-mono-num text-xs font-medium text-zinc-500">02 · Automated Test Architecture</p>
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
          <p className="font-mono-num text-xs font-medium text-zinc-500">03 · CI Quality Gate</p>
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

      <div className="mt-10 rounded-xl border border-zinc-200 bg-white p-6">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-zinc-100 pb-4">
          <div>
            <h3 className="text-lg font-semibold text-zinc-900">
              Test Metrics &amp; Pass Rate Breakdown
            </h3>
            <p className="mt-1 text-xs text-zinc-500">
              Verified test coverage and 100% pass rate across all 23 apps and test suites
            </p>
          </div>
          <div className="flex items-center gap-2 rounded-lg bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-800">
            <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse"></span>
            30 / 30 Checks Passing (100%)
          </div>
        </div>

        <div className="mt-6 h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={TEST_METRICS_CHART_DATA}
              margin={{ top: 10, right: 10, left: -20, bottom: 5 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#f4f4f5" />
              <XAxis
                dataKey="suite"
                tick={{ fontSize: 12, fill: '#71717a' }}
                tickLine={false}
              />
              <YAxis
                domain={[0, 10]}
                tick={{ fontSize: 12, fill: '#71717a' }}
                tickLine={false}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#ffffff',
                  borderColor: '#e4e4e7',
                  borderRadius: '0.5rem',
                  fontSize: '12px',
                }}
                formatter={(value: any) => [`${value} tests passed`, 'Passed']}
              />
              <Bar dataKey="passed" fill="#2563eb" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="mt-10">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h3 className="text-lg font-semibold text-zinc-900">
            Defects Found &amp; Fixed ({AUDIT_BUGS.length} issues across 23 apps)
          </h3>
          <span className="text-xs text-zinc-500">
            Ordered by severity · Verified on static dist/ &amp; dev server
          </span>
        </div>

        <div className="mt-4 overflow-x-auto rounded-xl border border-zinc-200 bg-white">
          <table className="w-full min-w-[760px] border-collapse text-left text-xs sm:text-sm">
            <thead>
              <tr className="border-b border-zinc-200 bg-zinc-50/80 text-xs font-semibold uppercase tracking-wide text-zinc-500">
                <th scope="col" className="px-4 py-3">App</th>
                <th scope="col" className="px-4 py-3">Steps to Reproduce</th>
                <th scope="col" className="px-4 py-3">Expected</th>
                <th scope="col" className="px-4 py-3">Actual</th>
                <th scope="col" className="px-4 py-3">Severity</th>
                <th scope="col" className="px-4 py-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100">
              {AUDIT_BUGS.map((bug) => (
                <tr key={bug.id} className="align-top hover:bg-zinc-50/60">
                  <td className="px-4 py-3 font-mono-num font-medium whitespace-nowrap text-zinc-900">
                    {bug.app}
                  </td>
                  <td className="px-4 py-3 text-zinc-600">{bug.stepsToReproduce}</td>
                  <td className="px-4 py-3 text-zinc-600">{bug.expected}</td>
                  <td className="px-4 py-3 text-zinc-700">{bug.actual}</td>
                  <td className="px-4 py-3 whitespace-nowrap">
                    <span
                      className={`inline-block rounded border px-2 py-0.5 text-xs font-medium ${SEVERITY_STYLE[bug.severity]}`}
                    >
                      {bug.severity}
                    </span>
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap font-medium text-emerald-700">
                    {bug.status}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="mt-10 rounded-xl border border-zinc-200 bg-white p-6">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-zinc-100 pb-4">
          <div>
            <h3 className="text-lg font-semibold text-zinc-900">
              Automated Test Report ({totalPassed} / {totalChecks} Passing)
            </h3>
            <p className="mt-1 text-xs text-zinc-500">
              Verified against production static build (dist/) with mocked external APIs
            </p>
          </div>
          <a
            href="/qa-report.html"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center rounded-lg bg-zinc-900 px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-blue-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
          >
            Open HTML Test Report
          </a>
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
              {TEST_SUITE_REPORT.map((row: TestSuiteSummary) => (
                <tr key={row.suite}>
                  <td className="py-2.5 pr-4 font-medium text-zinc-900">{row.suite}</td>
                  <td className="py-2.5 pr-4 font-mono-num text-xs text-zinc-500 whitespace-nowrap">
                    {row.runner}
                  </td>
                  <td className="py-2.5 pr-4 text-zinc-600">{row.scope}</td>
                  <td className="py-2.5 text-right font-mono-num font-semibold text-emerald-700 whitespace-nowrap">
                    {row.passed}/{row.total} passed
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
