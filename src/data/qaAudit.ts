export type BugSeverity = 'Critical' | 'High' | 'Medium' | 'Low';

export interface AuditBug {
  id: number;
  app: string;
  stepsToReproduce: string;
  expected: string;
  actual: string;
  severity: BugSeverity;
  status: 'Fixed';
}

export interface TestSuiteSummary {
  suite: string;
  runner: string;
  scope: string;
  passed: number;
  total: number;
}

export const QA_PROFILE = {
  name: 'Ismayil Tahmazov',
  role: 'QA Engineer',
  subtitle: 'Manual + Automation · Baku',
  githubUrl: 'https://github.com/IsmayilOfficial/React-portfolio',
  contactHref: 'mailto:ismayil.tahmazov@example.com',
  contactLabel: 'Contact',
};

export const AUDIT_BUGS: AuditBug[] = [
  {
    id: 1,
    app: '6-tabs',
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
    stepsToReproduce:
      'Navigate navbar menus with Tab or press Escape while modal/sidebar overlays are open.',
    expected: 'Submenus open on focus/click and Escape closes open overlays.',
    actual: 'Submenus relied solely on onMouseOver; Escape did not close 12-sidebar-modal.',
    severity: 'Low',
    status: 'Fixed',
  },
];

export const TEST_METRICS_CHART_DATA = [
  { suite: 'Unit Tests', passed: 4, total: 4, passRate: 100 },
  { suite: 'Gallery Shell', passed: 3, total: 3, passRate: 100 },
  { suite: 'Hooks & State', passed: 9, total: 9, passRate: 100 },
  { suite: 'Forms & Refs', passed: 5, total: 5, passRate: 100 },
  { suite: 'Context & Reducer', passed: 5, total: 5, passRate: 100 },
  { suite: 'Router & APIs', passed: 4, total: 4, passRate: 100 },
];

export const TEST_SUITE_REPORT: TestSuiteSummary[] = [
  {
    suite: 'Catalog & Filtering Unit Tests',
    runner: 'Node + tsx',
    scope: 'src/utils/filterProjects.test.ts (catalog integrity, filter/search, wrap navigation)',
    passed: 4,
    total: 4,
  },
  {
    suite: 'Portfolio Gallery Shell E2E',
    runner: 'Pytest + Playwright',
    scope: '23 cards, topic tabs, empty/reset, modal Next/Prev, 390px mobile overflow',
    passed: 3,
    total: 3,
  },
  {
    suite: 'Hooks & State Apps (01-07, 17, 20)',
    runner: 'Pytest + Playwright',
    scope: 'State flows, local data filtering, mocked Tours/Tabs/RandomUser & API errors',
    passed: 9,
    total: 9,
  },
  {
    suite: 'Forms & Refs Apps (08-11, 16)',
    runner: 'Pytest + Playwright',
    scope: 'Validation reset, localStorage CRUD reload, mobile nav aria-expanded, Markdown',
    passed: 5,
    total: 5,
  },
  {
    suite: 'Context & Reducer Apps (12-14, 22-23)',
    runner: 'Pytest + Playwright',
    scope: 'Escape overlays, submenus, mocked Cart/HackerNews/Quiz + empty & 500 states',
    passed: 5,
    total: 5,
  },
  {
    suite: 'Router & External API Apps (15, 18, 19, 21)',
    runner: 'Pytest + Playwright',
    scope: 'Hash routing details, rate-limit 403, repeated search, missing-key 401 states',
    passed: 4,
    total: 4,
  },
];


