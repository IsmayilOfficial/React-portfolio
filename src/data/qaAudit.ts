export type BugSeverity = 'Critical' | 'High' | 'Medium' | 'Low';

export type TestSuiteKey =
  | 'unit'
  | 'gallery'
  | 'hooks'
  | 'forms'
  | 'context'
  | 'router';

export interface AuditBug {
  id: number;
  app: string;
  appSlugs: string[];
  suiteKey: TestSuiteKey;
  stepsToReproduce: string;
  expected: string;
  actual: string;
  severity: BugSeverity;
  status: 'Fixed';
}

export interface TestSuiteSummary {
  key: TestSuiteKey;
  shortLabel: string;
  suite: string;
  runner: string;
  scope: string;
  testFile: string;
  appSlugs: string[];
  passed: number;
  total: number;
  passRate: number;
}

export const BUG_SEVERITIES: BugSeverity[] = ['Critical', 'High', 'Medium', 'Low'];

export const QA_PROFILE = {
  name: 'Ismayil Tahmazov',
  role: 'QA Engineer',
  subtitle: 'Manual + Automation · Baku',
  githubUrl: 'https://github.com/IsmayilOfficial/React-portfolio',
  ciWorkflowUrl: 'https://github.com/IsmayilOfficial/React-portfolio/actions/workflows/ci.yml',
  ciRunsApiUrl:
    'https://api.github.com/repos/IsmayilOfficial/React-portfolio/actions/workflows/ci.yml/runs?per_page=1&status=completed',
  contactEmail: 'ithelpdesk20132022@gmail.com',
  contactHref: 'mailto:ithelpdesk20132022@gmail.com',
  contactLabel: 'Contact',
};

export const AUDIT_BUGS: AuditBug[] = [
  {
    id: 1,
    app: '6-tabs',
    appSlugs: ['6-tabs'],
    suiteKey: 'hooks',
    stepsToReproduce:
      'Serve static dist/ without Vite proxy (or return 404/500 from /api/course-api/react-tabs-project).',
    expected: 'Experience data loads cleanly, or an explicit error state with retry renders.',
    actual: 'Returned 404 HTML; unhandled SyntaxError left the page stuck on "Loading..." forever.',
    severity: 'Critical',
    status: 'Fixed',
  },
  {
    id: 2,
    app: '14-cart',
    appSlugs: ['14-cart'],
    suiteKey: 'context',
    stepsToReproduce:
      'Serve static dist/ without Vite proxy or return 500 on /api/course-api/react-useReducer-cart-project.',
    expected: 'Cart items load with valid images, or loading stops with an API error message.',
    actual: 'Stuck forever on "Loading..." on API error; initial data.js fired 3 dead Cloudinary 404 image requests.',
    severity: 'Critical',
    status: 'Fixed',
  },
  {
    id: 3,
    app: '2-tours',
    appSlugs: ['2-tours'],
    suiteKey: 'hooks',
    stepsToReproduce:
      'Serve static dist/ without Vite proxy or return HTTP 500 on /api/course-api/react-tours-project.',
    expected: 'Tours load from static fallback/proxy, or an error state with retry renders.',
    actual: '404 HTML triggered SyntaxError and catch rendered misleading "no tours left" empty state.',
    severity: 'Critical',
    status: 'Fixed',
  },
  {
    id: 4,
    app: '18-pagination',
    appSlugs: ['18-pagination'],
    suiteKey: 'router',
    stepsToReproduce:
      'Open Pagination when GitHub API returns HTTP 403 rate limit JSON or an empty array.',
    expected: 'Error or empty message renders safely without crashing.',
    actual: 'Unchecked response caused data[page] to be undefined and crashed followers.map with TypeError.',
    severity: 'High',
    status: 'Fixed',
  },
  {
    id: 5,
    app: '22-hacker-news',
    appSlugs: ['22-hacker-news'],
    suiteKey: 'context',
    stepsToReproduce:
      'Search a non-matching query (nbPages: 0) and click pagination, or simulate a 500 response.',
    expected: 'Empty message shows, pagination buttons disable at 0 of 0, and errors clear loading.',
    actual: 'Displayed "1 of 0", prev dispatched page=-1, and catch left spinner stuck forever.',
    severity: 'High',
    status: 'Fixed',
  },
  {
    id: 6,
    app: '23-quiz',
    appSlugs: ['23-quiz'],
    suiteKey: 'context',
    stepsToReproduce:
      'Submit the quiz setup form when opentdb.com fails or rejects the request.',
    expected: 'Loading stops and setup form shows the error message.',
    actual: 'Rejected axios request returned to setup form with no error text and loading left true.',
    severity: 'High',
    status: 'Fixed',
  },
  {
    id: 7,
    app: '19-stock-photos',
    appSlugs: ['19-stock-photos'],
    suiteKey: 'router',
    stepsToReproduce:
      'Search "cats" (page becomes 1), then change query to "dogs" and submit again; also scroll.',
    expected: 'Second search fetches "dogs"; scroll listener cleans up and reads current loading state.',
    actual: 'setPage(1) did not re-trigger fetch; removeEventListener received undefined; stale closure on loading.',
    severity: 'High',
    status: 'Fixed',
  },
  {
    id: 8,
    app: '17-random-person',
    appSlugs: ['17-random-person'],
    suiteKey: 'hooks',
    stepsToReproduce:
      'Hover directly over the SVG path inside an attribute icon button, or simulate randomuser.me failure.',
    expected: 'Hover/focus/click updates the active profile field; API failures display an error.',
    actual: 'e.target missed <button class="icon"> when hovering SVG; fetch lacked try/catch and response.ok.',
    severity: 'Medium',
    status: 'Fixed',
  },
  {
    id: 9,
    app: '9-color-generator',
    appSlugs: ['9-color-generator'],
    suiteKey: 'forms',
    stepsToReproduce:
      'Submit an invalid color string (triggers error border), then submit valid hex "#2563eb".',
    expected: 'Error class clears after valid submission.',
    actual: 'setError(false) was never called, leaving class="error" stuck permanently.',
    severity: 'Medium',
    status: 'Fixed',
  },
  {
    id: 10,
    app: '15-cocktails',
    appSlugs: ['15-cocktails'],
    suiteKey: 'router',
    stepsToReproduce:
      'Open home or detail page when thecocktaildb.com returns HTTP 500 or fails.',
    expected: 'Distinct API error message displays instead of empty-search text.',
    actual: 'Rendered "no cocktails matched your search criteria"; detail view also had "instructons" typo.',
    severity: 'Medium',
    status: 'Fixed',
  },
  {
    id: 11,
    app: '10 apps (icon buttons)',
    appSlugs: [
      '3-reviews',
      '4-accordion',
      '7-slider',
      '10-grocery-bud',
      '11-navbar',
      '12-sidebar-modal',
      '13-stripe-submenus',
      '14-cart',
      '17-random-person',
      '19-stock-photos',
    ],
    suiteKey: 'forms',
    stepsToReproduce:
      'Inspect icon-only controls in apps 03, 04, 07, 10, 11, 12, 13, 14, 17, 19 via accessibility tree.',
    expected: 'Every icon-only button has a descriptive aria-label (and aria-expanded on disclosures).',
    actual: 'Icon-only buttons exposed empty accessible names to screen readers and automated locators.',
    severity: 'Medium',
    status: 'Fixed',
  },
  {
    id: 12,
    app: '6 apps (form inputs)',
    appSlugs: [
      '9-color-generator',
      '10-grocery-bud',
      '16-markdown-preview',
      '19-stock-photos',
      '21-movie-db',
      '22-hacker-news',
    ],
    suiteKey: 'forms',
    stepsToReproduce:
      'Inspect text inputs and textareas in apps 09, 10, 16, 19, 21, 22.',
    expected: 'Every field has a label or aria-label and valid input type.',
    actual: 'Inputs lacked accessible labels; 21-movie-db had type="text " with a trailing space.',
    severity: 'Low',
    status: 'Fixed',
  },
  {
    id: 13,
    app: '12-sidebar-modal, 13-stripe-submenus',
    appSlugs: ['12-sidebar-modal', '13-stripe-submenus'],
    suiteKey: 'context',
    stepsToReproduce:
      'Navigate navbar menus with Tab or press Escape while modal/sidebar overlays are open.',
    expected: 'Submenus open on focus/click and Escape closes open overlays.',
    actual: 'Submenus relied solely on onMouseOver; Escape did not close 12-sidebar-modal.',
    severity: 'Low',
    status: 'Fixed',
  },
];

export const TEST_SUITE_REPORT: TestSuiteSummary[] = [
  {
    key: 'unit',
    shortLabel: 'Unit Tests',
    suite: 'Catalog & Filtering Unit Tests',
    runner: 'Node + tsx',
    scope: 'src/utils/filterProjects.test.ts (catalog integrity, filter/search, wrap navigation)',
    testFile: 'src/utils/filterProjects.test.ts',
    appSlugs: [],
    passed: 4,
    total: 4,
    passRate: 100,
  },
  {
    key: 'gallery',
    shortLabel: 'Gallery Shell',
    suite: 'Portfolio Gallery Shell E2E',
    runner: 'Pytest + Playwright',
    scope: '23 cards, topic tabs, empty/reset, modal Next/Prev, 390px mobile layout',
    testFile: 'tests/test_gallery.py',
    appSlugs: [],
    passed: 3,
    total: 3,
    passRate: 100,
  },
  {
    key: 'hooks',
    shortLabel: 'Hooks & State',
    suite: 'Hooks & State Apps (01-07, 17, 20)',
    runner: 'Pytest + Playwright',
    scope: 'State flows, local data filtering, mocked Tours/Tabs/RandomUser & API errors',
    testFile: 'tests/test_hooks_and_state.py',
    appSlugs: [
      '1-birthday-reminder',
      '2-tours',
      '3-reviews',
      '4-accordion',
      '5-menu',
      '6-tabs',
      '7-slider',
      '17-random-person',
      '20-dark-mode',
    ],
    passed: 9,
    total: 9,
    passRate: 100,
  },
  {
    key: 'forms',
    shortLabel: 'Forms & Refs',
    suite: 'Forms & Refs Apps (08-11, 16)',
    runner: 'Pytest + Playwright',
    scope: 'Validation reset, localStorage CRUD reload, mobile nav aria-expanded, Markdown',
    testFile: 'tests/test_forms_and_refs.py',
    appSlugs: [
      '8-lorem-ipsum',
      '9-color-generator',
      '10-grocery-bud',
      '11-navbar',
      '16-markdown-preview',
    ],
    passed: 5,
    total: 5,
    passRate: 100,
  },
  {
    key: 'context',
    shortLabel: 'Context & Reducer',
    suite: 'Context & Reducer Apps (12-14, 22-23)',
    runner: 'Pytest + Playwright',
    scope: 'Escape overlays, submenus, mocked Cart/HackerNews/Quiz + empty & 500 states',
    testFile: 'tests/test_context_and_reducer.py',
    appSlugs: [
      '12-sidebar-modal',
      '13-stripe-submenus',
      '14-cart',
      '22-hacker-news',
      '23-quiz',
    ],
    passed: 5,
    total: 5,
    passRate: 100,
  },
  {
    key: 'router',
    shortLabel: 'Router & APIs',
    suite: 'Router & External API Apps (15, 18, 19, 21)',
    runner: 'Pytest + Playwright',
    scope: 'Hash routing details, rate-limit 403, repeated search, missing-key 401 states',
    testFile: 'tests/test_router_and_apis.py',
    appSlugs: [
      '15-cocktails',
      '18-pagination',
      '19-stock-photos',
      '21-movie-db',
    ],
    passed: 4,
    total: 4,
    passRate: 100,
  },
];

export const TEST_METRICS_CHART_DATA = TEST_SUITE_REPORT.map((row) => ({
  key: row.key,
  suite: row.shortLabel,
  fullSuite: row.suite,
  passed: row.passed,
  total: row.total,
  passRate: row.passRate,
  runner: row.runner,
  appCount: row.appSlugs.length,
}));

export function getBugsForApp(slug: string): AuditBug[] {
  return AUDIT_BUGS.filter((bug) => bug.appSlugs.includes(slug));
}

export function getSuiteForApp(slug: string): TestSuiteSummary | undefined {
  return TEST_SUITE_REPORT.find((suite) => suite.appSlugs.includes(slug));
}

export function getBugsForSuite(suiteKey: TestSuiteKey): AuditBug[] {
  const suite = TEST_SUITE_REPORT.find((item) => item.key === suiteKey);
  if (!suite) return [];
  if (suite.appSlugs.length === 0) return [];
  return AUDIT_BUGS.filter((bug) =>
    bug.appSlugs.some((slug) => suite.appSlugs.includes(slug))
  );
}

export function getTestSuiteTotals() {
  const passed = TEST_SUITE_REPORT.reduce((acc, item) => acc + item.passed, 0);
  const total = TEST_SUITE_REPORT.reduce((acc, item) => acc + item.total, 0);
  const passRate = total > 0 ? Math.round((passed / total) * 100) : 0;
  return { passed, total, passRate };
}
