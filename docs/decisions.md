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
