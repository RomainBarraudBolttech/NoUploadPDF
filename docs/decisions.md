# NoUploadPDF Architecture & Process Decisions

Update the relevant decision record here whenever a technical or workflow choice changes.

## ADR-001: Process every file in the visitor's browser

- **Question**: Where should PDF files be processed—on a backend server or in the visitor's browser?
- **Decision**: Process every uploaded file entirely inside the visitor's browser.
- **Why**:
  - **Privacy**: Documents never leave the user's computer, making the zero-upload promise verifiable by inspecting network traffic.
  - **Cost**: Zero server-side PDF compute, temp storage, or bandwidth egress keeps hosting inside Vercel's free Hobby plan.
  - **Speed**: Typical documents finish faster locally with no file upload or result download round-trip.
- **What it costs**:
  - The visitor's own device does all CPU and memory work.
  - A browser tab has limited RAM, so very large PDFs or high-DPI multi-page renders can hit tab memory limits.
  - Heavy batch or memory-intensive jobs would require introducing a server later.

## ADR-002: One tool registry, one shared shell, and one PDF engine in a Web Worker

- **Question**: How should the 11 PDF tools be organized across routes, UI components, and PDF processing code?
- **Decision**: Drive home cards, routes, and metadata from one tool registry (`src/lib/tools/registry.ts`), wrap every tool page in one shared UI shell component, and run all PDF operations through one PDF engine inside a Web Worker (`src/lib/pdf-engine/`), following `src/lib/pdf-engine/AGENTS.md` (no DOM APIs, React, `window`, `fetch`, or telemetry; one PDF operation per file).
- **Why**:
  - Keeps all 11 tools consistent in navigation, privacy messaging, file dropzones, progress states, and error handling without duplicating page chrome.
  - Offloads CPU-intensive PDF parsing, rendering, and serialization from the main UI thread so the browser stays responsive.
  - Enforces privacy and single-responsibility boundaries inside `src/lib/pdf-engine/`.
- **What it costs**:
  - Requires designing a typed worker message protocol and flexible UI shell before individual tools can be built.
  - Tools with richer interactions (such as placing a signature on a page or reordering page thumbnails) must fit cleanly into the shared shell's slot and state model.

## ADR-003: Every change goes through a pull request with CI and a Vercel preview

- **Question**: How should changes be reviewed, verified, and deployed to `main`?
- **Decision**: Every change goes through a feature branch and pull request that passes GitHub Actions CI (`npm run lint`, `npm run typecheck`, `npm run build` in `.github/workflows/ci.yml`) and receives a Vercel preview deployment before merging to `main`.
- **Why**:
  - Catches lint, TypeScript, and Next.js build failures before code reaches `main`.
  - Provides an isolated Vercel preview URL to test real browser PDF behavior and static asset rendering on every PR.
  - Keeps `main` clean and ready for production at all times.
- **What it costs**:
  - Adds branch, PR, and review overhead even for small changes.
  - Uses GitHub Actions CI minutes and Vercel Hobby preview build quota on each push.

## ADR-004: Tool URLs come from a fixed slug in the tool registry, never the display name

- **Question**: Should a tool page's URL path be derived from its display `name` or from a fixed `slug` field?
- **Decision**: Derive every tool page's URL strictly from its fixed `slug` field in `src/lib/tools/registry.ts` (`ToolDefinition.slug` in `src/lib/tools/types.ts`), never from `name`.
- **Why**:
  - **Stable links**: Renaming a tool's user-facing `name` (for copy, clarity, or localization) will never change its route or break bookmarks and shared links.
  - **Single source of truth**: `generateStaticParams`, route lookup, and `ToolCard` links all read the exact same `slug` property.
- **What it costs**:
  - Changing a tool's URL later requires intentionally editing `slug` (and adding a redirect if old links must stay valid), rather than happening automatically on rename.
  - Every new tool must explicitly define a URL-safe, unique `slug` in `src/lib/tools/registry.ts`.

## ADR-005: Compact first-screen home page with a global group-dropdown menu and About page

- **Question**: How should the home page show both what the site does and all 11 tools immediately, and how should visitors navigate across pages?
- **Decision**: Replace the tall home hero and "How it works" section with a concise first-screen intro above a compact tool grid so all 11 tools are visible without scrolling on a standard desktop viewport, move detailed explanation to `/about`, and render a shared top navigation bar on every page with one registry-driven dropdown per tool group (`TOOL_GROUPS` / `TOOLS`) plus an **About** link.
- **Why**:
  - **Immediate clarity**: Visitors understand the site's purpose and see every tool the moment `/` loads, instead of scrolling past a full-screen hero.
  - **Consistent navigation**: Keeping the group dropdowns and About link in one shared header across all pages lets visitors switch tools from anywhere while keeping `src/lib/tools/registry.ts` as the single source of truth.
- **What it costs**:
  - Home page copy and card spacing must stay compact enough for all 11 tools to fit in one desktop screen, relying on `/about` for deeper explanation.
  - The shared header needs accessible dropdown behavior (keyboard navigation, outside-click/Escape dismissal, and responsive mobile layout) across every route.

## ADR-006: Use `@cantoo/pdf-lib` in the Web Worker and `pdfjs-dist` only for thumbnails

- **Question**: Which PDF libraries should run PDF edits in the Web Worker and draw page thumbnails in the UI?
- **Decision**: Use `@cantoo/pdf-lib` inside `src/lib/pdf-engine/` for all PDF modifications, and use `pdfjs-dist` (`pdf.js`) only on the UI side to read page counts and render page thumbnails onto `<canvas>`.
- **Why**:
  - **Active maintenance**: The original `pdf-lib` package has had no release since 2021, whereas `@cantoo/pdf-lib` is an actively maintained fork with ongoing fixes and up-to-date TypeScript types.
  - **Clean separation**: Keeping `@cantoo/pdf-lib` inside the DOM-free Web Worker (`src/lib/pdf-engine/`) while `pdf.js` handles canvas thumbnail rendering avoids mixing DOM code into the engine.
- **What it costs**:
  - Two PDF libraries are bundled for tool pages (`@cantoo/pdf-lib` for the engine worker and `pdfjs-dist` plus its worker for thumbnails).
  - Future tool implementations must target `@cantoo/pdf-lib`'s API and behavior.
