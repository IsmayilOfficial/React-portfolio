# React Projects QA Portfolio

[![CI](https://github.com/IsmayilOfficial/React-portfolio/actions/workflows/ci.yml/badge.svg)](https://github.com/IsmayilOfficial/React-portfolio/actions/workflows/ci.yml)

**Live Demo:** [Live Portfolio Gallery (placeholder)](https://your-demo-url.example.com)

---

## About Me

Hi, I am **Ismayil Tahmazov**, a **QA Engineer (manual + automation)** based in **Baku**, looking for a **full-time on-site QA role**.

This repository contains 23 React applications combined into one Vite gallery. I audited every app manually and in headless Chromium, documented the real defects by severity, fixed the bugs without rewriting working features, built a **Python + Playwright + Pytest** end-to-end test suite using the **Page Object Model (POM)**, and connected everything to **GitHub Actions CI**.

---

## Gallery Preview

![Portfolio Gallery](docs/screenshots/00-gallery.png)

The root gallery lets recruiters filter all 23 apps by React topic, search by title or hook, launch any app in a modal or new tab, and inspect the **"How I test"** section containing the full defect table and automated HTML test report (`/qa-report.html`).

---

## All 23 Apps & Screenshots

| # | App | 1-Line Description | Screenshot |
| --- | --- | --- | --- |
| 01 | Birthday Reminder | Display upcoming birthday cards and clear the list with `useState`. | ![Birthday Reminder](docs/screenshots/01-birthday-reminder.png) |
| 02 | Tours | Fetch travel packages with expandable descriptions, card removal, and error retry. | ![Tours](docs/screenshots/02-tours.png) |
| 03 | Reviews | Cycle through customer reviews sequentially or pick a random entry. | ![Reviews](docs/screenshots/03-reviews.png) |
| 04 | Questions (Accordion) | Toggle FAQ answers open and closed with accessible disclosure state. | ![Questions](docs/screenshots/04-accordion.png) |
| 05 | Menu | Filter restaurant dishes dynamically by category with prices and photos. | ![Menu](docs/screenshots/05-menu.png) |
| 06 | Tabs | Switch between developer job histories loaded from Course API data. | ![Tabs](docs/screenshots/06-tabs.png) |
| 07 | Slider | Auto-play testimonial carousel with previous/next controls and timer cleanup. | ![Slider](docs/screenshots/07-slider.png) |
| 08 | Lorem Ipsum Generator | Controlled numeric form that generates clamped placeholder paragraphs. | ![Lorem Ipsum Generator](docs/screenshots/08-lorem-ipsum.png) |
| 09 | Color Shades Generator | Generate color tints and shades from hex input with click-to-copy support. | ![Color Shades Generator](docs/screenshots/09-color-generator.png) |
| 10 | Grocery Bud | Add, edit, and delete grocery items persisted in `localStorage` with alerts. | ![Grocery Bud](docs/screenshots/10-grocery-bud.png) |
| 11 | Navbar | Responsive navigation bar measuring dynamic link height using `useRef`. | ![Navbar](docs/screenshots/11-navbar.png) |
| 12 | Modal And Sidebar | Control global sidebar and modal overlays via React Context and `Escape`. | ![Modal And Sidebar](docs/screenshots/12-sidebar-modal.png) |
| 13 | Stripe Submenus | Hover, focus, or click navigation items to position dynamic submenus. | ![Stripe Submenus](docs/screenshots/13-stripe-submenus.png) |
| 14 | Cart | Manage cart item quantities, removals, clear-all, and live totals with `useReducer`. | ![Cart](docs/screenshots/14-cart.png) |
| 15 | Cocktails | Search cocktails from TheCocktailDB and view detail pages via React Router. | ![Cocktails](docs/screenshots/15-cocktails.png) |
| 16 | Markdown Preview | Split-screen live Markdown editor and rendered HTML preview. | ![Markdown Preview](docs/screenshots/16-markdown-preview.png) |
| 17 | Random Person | Load random user profiles and inspect contact attributes on hover, focus, or click. | ![Random Person](docs/screenshots/17-random-person.png) |
| 18 | Pagination | Client-side pagination over GitHub follower cards with safe error handling. | ![Pagination](docs/screenshots/18-pagination.png) |
| 19 | Stock Photos | Search and paginate Unsplash photography with infinite scroll and error states. | ![Stock Photos](docs/screenshots/19-stock-photos.png) |
| 20 | Dark Mode | Toggle light/dark CSS themes with `localStorage` persistence and `moment` dates. | ![Dark Mode](docs/screenshots/20-dark-mode.png) |
| 21 | Movie DB | Search movies from OMDb and open detail pages using React Router. | ![Movie DB](docs/screenshots/21-movie-db.png) |
| 22 | Hacker News | Search Algolia Hacker News stories with pagination and story removal. | ![Hacker News](docs/screenshots/22-hacker-news.png) |
| 23 | Quiz | Configure trivia questions from OpenTDB, track live score, and view results. | ![Quiz](docs/screenshots/23-quiz.png) |

---

## Tools & Frameworks

### Application Dependencies (`package.json`)

| Package | Role |
| --- | --- |
| `react`, `react-dom` | Renders the portfolio gallery UI and all 23 interactive apps. |
| `react-router-dom` | Client-side routing (`HashRouter`) for Cocktails (`15`) and Movie DB (`21`). |
| `axios` | HTTP client used in Quiz (`23`) to fetch trivia questions. |
| `moment` | Formats article publication dates in Dark Mode (`20`). |
| `react-icons` | Provides SVG icons for buttons, cards, social links, and accordions. |
| `react-markdown` | Renders live Markdown input into formatted HTML in Markdown Preview (`16`). |
| `values.js` | Computes color tint and shade scales in Color Shades Generator (`09`). |
| `vite`, `@vitejs/plugin-react` | Multi-page Vite dev server, JSX compiler, and production bundler. |
| `tailwindcss`, `@tailwindcss/vite` | Utility-first styling for the portfolio gallery and "How I test" section. |
| `typescript`, `@types/*` | Runs `tsc --noEmit` static type checks across the gallery TypeScript code. |
| `tsx` | Executes TypeScript unit tests directly with Node via `npm test`. |

### QA & Test Dependencies (`tests/requirements.txt`)

| Package | Role |
| --- | --- |
| `pytest` | Python test runner executing unit-style fixtures, assertions, and hooks. |
| `playwright` | Automates headless Chromium and intercepts/mocks APIs via `page.route`. |
| `pytest-playwright` | Integrates Playwright browser and page management into Pytest. |
| `pytest-html` | Generates the self-contained HTML test report (`reports/pytest-report.html`). |

---

## External APIs & Required Keys

| App | API | Key Required | Notes |
| --- | --- | --- | --- |
| `02-tours`, `06-tabs`, `14-cart` | Course API (`https://course-api.com`) | No | Uses Vite `/api/course-api` proxy in dev and static JSON snapshots in `public/api/course-api/` for `dist/` builds. |
| `15-cocktails` | TheCocktailDB (`thecocktaildb.com`) | No | Public free endpoint. |
| `17-random-person` | RandomUser (`randomuser.me`) | No | Public free endpoint. |
| `18-pagination` | GitHub Users API (`api.github.com`) | No | Subject to unauthenticated rate limits (HTTP 403 handled cleanly). |
| `19-stock-photos` | Unsplash API (`api.unsplash.com`) | Yes (`REACT_APP_ACCESS_KEY`) | Set in `.env` from `.env.example` for live calls; mocked in tests. |
| `21-movie-db` | OMDb API (`omdbapi.com`) | Yes (`REACT_APP_MOVIE_API_KEY`) | Set in `.env` from `.env.example` for live calls; mocked in tests. |
| `22-hacker-news` | Algolia HN API (`hn.algolia.com`) | No | Public free search endpoint. |
| `23-quiz` | Open Trivia DB (`opentdb.com`) | No | Public free trivia endpoint. |

> Never commit real API keys. Copy `.env.example` to `.env` locally only if you want to test `19-stock-photos` or `21-movie-db` against live Unsplash/OMDb servers.

---

## How to Install, Run, Test & Take Screenshots

**Prerequisites:** Node.js `20+` and Python `3.11+`

### 1. Install Dependencies

```bash
npm install
python -m pip install -r tests/requirements.txt
playwright install chromium
```

### 2. Run Locally & Build

```bash
npm run dev       # Start Vite gallery + apps on http://localhost:3000
npm run lint      # Run TypeScript check (tsc --noEmit)
npm run build     # Build production static site into dist/
npm run preview   # Preview production build
```

### 3. Run Automated Tests

```bash
# JavaScript unit tests (4 tests in src/utils/filterProjects.test.ts)
npm test

# Python + Playwright + Pytest E2E suite (26 tests + HTML report)
pytest -c tests/pytest.ini --html=reports/pytest-report.html --self-contained-html
```

If port `3000` is not already running, `tests/conftest.py` automatically builds `dist/` if needed and serves the static production build on a temporary local HTTP server during test execution.

### 4. Capture Screenshots

```bash
npm run screenshots
```

This runs `scripts/capture_screenshots.py` via `scripts/run-screenshots.mjs` and saves `00-gallery.png` plus `01-birthday-reminder.png` .. `23-quiz.png` into `docs/screenshots/`.

---

## Test Coverage, Bugs Found & Fixed

### Automated Coverage (30 Checks Total)

- **Unit Tests (`npm test`, 4/4 passing):** Catalog count (23), topic filtering, search query matching, empty results, and modal wrap-around navigation in `src/utils/filterProjects.test.ts`.
- **E2E Gallery & App Suite (`pytest`, 26/26 passing):**
  - **Page Objects (`tests/pages/`):** Reusable `BasePage`, `GalleryPage`, and app-specific page objects (`tests/pages/project_pages.py`).
  - **Mocked APIs (`tests/mocks.py`):** Deterministic route mocks for Course API, CocktailDB, RandomUser, GitHub, Unsplash, OMDb, Algolia HN, and OpenTDB (including HTTP 401/403/500 failure cases).
  - **Cross-Cutting Checks:** Every test checks for uncaught `pageerror` exceptions; gallery tests also check `390px` mobile horizontal overflow (`scrollWidth <= innerWidth`).

### Bugs Found & Fixed (13 Defect Groups)

| Severity | App(s) | Root Cause Found | Fix Applied |
| --- | --- | --- | --- |
| Critical | `6-tabs` | `/api/course-api/react-tabs-project` returned 404 HTML on static `dist/` builds and hung forever on `Loading...`. | Added static JSON snapshots in `public/api/course-api/` plus `response.ok`/`try-catch` error & retry UI. |
| Critical | `14-cart` | `/api/course-api/react-useReducer-cart-project` failed on static builds (`Loading...` forever); initial `data.js` also fired 3 dead Cloudinary 404 image requests. | Added static snapshot, safe initial state before fetch, and explicit API error banner. |
| Critical | `2-tours` | Static build 404 triggered `SyntaxError` and showed a misleading `"no tours left"` screen. | Added static snapshot plus separate error message and retry action. |
| High | `18-pagination` | HTTP 403/rate-limit or empty response caused `followers.map` `TypeError` crash. | Added `response.ok`, array validation, and empty/error UI messages. |
| High | `22-hacker-news` | Empty results rendered `"1 of 0"`, `Prev` dispatched `page: -1`, and failed fetches left spinner stuck. | Clamped pagination at `0 of 0`, disabled out-of-bounds controls, added empty/error states. |
| High | `23-quiz` | Rejected `axios` call stayed on setup form with no error text and `loading` stuck `true`. | Added `catch` handling with `setLoading(false)` and user-visible error message. |
| High | `19-stock-photos` | Submitting a second search while `page === 1` skipped fetching; scroll listener leaked (`removeEventListener(undefined)`) with stale `loading`. | Added `searchTrigger` counter, `loadingRef`, stable scroll listener cleanup, and API/missing-key error display. |
| Medium | `17-random-person` | Hovering `<svg>` inside `.icon` buttons failed `e.target.classList` check; lacked error handling and keyboard support. | Used `e.currentTarget`, added `onFocus`/`onClick`, `try/catch`, and `response.ok`. |
| Medium | `9-color-generator` | Invalid input set `error = true`, and subsequent valid hex submission never cleared `error`. | Added `setError(false)` on valid parse and guarded Clipboard API usage. |
| Medium | `15-cocktails` | API errors showed `"no cocktails matched your search criteria"`; detail view had `"instructons :"` typo. | Separated API error state from empty search and fixed typo. |
| Medium | 10 apps (`03, 04, 07, 10, 11, 12, 13, 14, 17, 19`) | Icon-only `<button>` elements exposed empty accessible names. | Added descriptive `aria-label` attributes (and `aria-expanded` on disclosures). |
| Low | 6 apps (`09, 10, 16, 19, 21, 22`) | Inputs/textareas lacked accessible labels; `21-movie-db` had `type='text '`. | Added `aria-label` attributes and trimmed invalid input type space. |
| Low | `12-sidebar-modal`, `13-stripe-submenus` | `13-stripe-submenus` ignored keyboard focus/click; `12-sidebar-modal` ignored `Escape`. | Added `onFocus`/`onClick` submenu triggers and `Escape` key handler. |

---

## Credits

- **Course Foundation:** The 23 core React applications (`*/setup` and `*/final`) are based on **John Smilga's React Projects course**.
- **What I Added Myself:**
  - Unified Vite multi-page portfolio gallery (`src/`, `projects/`, `vite.config.ts`) with category tabs, live search, modal runner, and **"How I test"** section
  - Static Course API fallback snapshots (`public/api/course-api/*`) so static deployments work without a proxy
  - Audit and fixes for all 13 defect groups across API error handling, state edge cases, keyboard interaction, and accessibility
  - `npm test` TypeScript unit test wiring (`src/utils/filterProjects.test.ts`)
  - Python + Playwright + Pytest Page Object test suite (`tests/`) with mocked external APIs (`tests/mocks.py`)
  - GitHub Actions CI pipeline (`.github/workflows/ci.yml`) and self-contained HTML test reporting (`/qa-report.html`)
  - Automated Playwright screenshot capture script (`scripts/capture_screenshots.py`, `npm run screenshots`) and portfolio documentation (`README.md`)
