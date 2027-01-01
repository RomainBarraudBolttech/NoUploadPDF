# NoUploadPDF Implementation Task List

Keep each task small enough for one chat, and tick its checkbox (`- [x]`) once all done criteria are verified.

## Foundation

- [x] **Task 1: Replace the default Next.js favicon with the NoUploadPDF icon**
  - Replace `src/app/favicon.ico` (and add `src/app/icon.svg` if helpful for crisp scaling) with a custom icon depicting a PDF page with a lock in the site's one accent colour (`#0069a8` / Tailwind `sky-700`, documented in `docs/requirements.md`).
  - **Done criteria**:
    - Default Vercel/Next.js triangle/favicon is replaced with a PDF-page-with-lock icon using `#0069a8`.
    - `src/app/layout.tsx` or Next.js App Router metadata resolves the new icon cleanly.
    - `npm run lint`, `npm run typecheck`, and `npm run build:webpack` pass.

- [x] **Task 2: Give every PDF tool its own page from the registry (still coming soon)**
  - Add a dynamic App Router route (`src/app/[slug]/page.tsx`) generated from `TOOLS` in `src/lib/tools/registry.ts` using `generateStaticParams`, rendering a consistent coming-soon view with a back link to `/` and returning `notFound()` for unknown slugs. Keep `ToolCard` linking to `/<slug>` (or show coming-soon state while linking cleanly so every tool URL is reachable).
  - **Done criteria**:
    - All 11 slugs from `src/lib/tools/registry.ts` build and render their tool name, description, group, and coming-soon notice.
    - Unknown slugs return HTTP 404 (`notFound()`).
    - `npm run lint`, `npm run typecheck`, and `npm run build:webpack` pass.

- [x] **Task 3: Compact first-screen home page, global group-dropdown menu, and About page**
  - Rework `/` so a visitor immediately sees what NoUploadPDF does and all 11 tools without scrolling on a standard desktop viewport, add a shared top navigation menu on every page (via `src/app/layout.tsx`) with one dropdown per tool group from `TOOL_GROUPS`/`TOOLS` in `src/lib/tools/registry.ts` plus an **About** link, and create `/about` (`src/app/about/page.tsx`) for the detailed "how it works" and browser-privacy explanation.
  - **Done criteria**:
    - On `/`, the first screen states what the site does and displays all 11 tools across the four groups without vertical scrolling on a standard desktop viewport.
    - Every page displays the top menu with one accessible dropdown per tool group (`Organize`, `Convert`, `Edit`, `Optimize`) linking to each tool's `/<slug>` route, plus an **About** link to `/about`.
    - `/about` builds and explains how NoUploadPDF processes files locally in the browser.
    - `npm run lint`, `npm run typecheck`, and `npm run build:webpack` pass.

- [x] **Task 4: Build the shared tool shell component**
  - Create a reusable shell component (for example `src/components/ToolShell.tsx`) with header/back link to `/`, "100% browser-based" privacy indicator, file dropzone/picker with file list and clear/remove actions, tool-specific options slot, processing progress/error banner, and result download action using the `#0069a8` / `sky-700` accent colour.
  - **Done criteria**:
    - Tool pages render inside the shared shell without duplicating layout or dropzone code.
    - File validation, clear/reset, loading state, and error display work cleanly on desktop and mobile viewports.
    - `npm run lint`, `npm run typecheck`, and `npm run build:webpack` pass.

- [x] **Task 5: Build the Web Worker PDF engine foundation**
  - Set up the client-side PDF library (such as `pdf-lib`) and create a typed Web Worker + main-thread client bridge under `src/lib/pdf-engine/` obeying `src/lib/pdf-engine/AGENTS.md` (no DOM, React, `window`, `fetch`, or telemetry; one PDF operation per file).
  - **Done criteria**:
    - Worker boots cleanly under both `npm run dev` and `npm run build:webpack` without network calls.
    - Typed request/response/error protocol supports progress or status updates and returns downloadable `Uint8Array` / `Blob` results.
    - `npm run lint`, `npm run typecheck`, and `npm run build:webpack` pass.

## PDF Tools (Persona Priorities First)

- [ ] **Task 6: Implement Merge PDF (`merge`) — Asha's workflow**
  - Add `merge` worker operation in `src/lib/pdf-engine/`, wire `/merge` to accept multiple PDFs, reorder/remove them before merging, download the combined PDF, and set `status: "ready"` for `merge` in `src/lib/tools/registry.ts`.
  - **Done criteria**:
    - Two or more valid PDFs merge in user-chosen order into one downloadable PDF in the browser with zero network requests.
    - `merge` displays as "Ready" on `/` and links to `/merge`.
    - `npm run lint`, `npm run typecheck`, and `npm run build:webpack` pass.

- [ ] **Task 7: Implement Images to PDF (`images-to-pdf`) — Meera's workflow**
  - Add `images-to-pdf` worker operation supporting JPG and PNG files with ordering and page size/margin options, wire `/images-to-pdf`, and set `status: "ready"` in `src/lib/tools/registry.ts`.
  - **Done criteria**:
    - Multiple JPG/PNG images convert in order into a single downloadable PDF locally.
    - `images-to-pdf` displays as "Ready" on `/` and links to `/images-to-pdf`.
    - `npm run lint`, `npm run typecheck`, and `npm run build:webpack` pass.

- [ ] **Task 8: Implement Sign PDF (`sign`) — Ravi's workflow**
  - Add `sign` worker operation and signature pad / image placement UI inside `/sign` so a user can draw or upload a signature, choose target page and placement, stamp it onto the PDF, and set `status: "ready"` in `src/lib/tools/registry.ts`.
  - **Done criteria**:
    - A drawn signature stamps onto the chosen page at the selected position and exports as a valid PDF locally.
    - `sign` displays as "Ready" on `/` and links to `/sign`.
    - `npm run lint`, `npm run typecheck`, and `npm run build:webpack` pass.

## Remaining PDF Tools

- [ ] **Task 9: Implement Split PDF (`split`)**
  - Add `split` worker operation supporting page range inputs (for example `1-3, 4-6`), wire `/split` with single or ZIP/multi-file download, and set `status: "ready"` in `src/lib/tools/registry.ts`.
  - **Done criteria**:
    - Splitting a multi-page PDF by ranges produces valid separate PDF files locally; invalid ranges show clear inline errors.
    - `split` displays as "Ready" on `/` and links to `/split`.
    - `npm run lint`, `npm run typecheck`, and `npm run build:webpack` pass.

- [ ] **Task 10: Implement Extract Pages (`extract-pages`)**
  - Add `extract-pages` worker operation to pick specific pages or ranges into one new PDF, wire `/extract-pages`, and set `status: "ready"` in `src/lib/tools/registry.ts`.
  - **Done criteria**:
    - Selected pages extract into a new downloadable PDF in the browser; out-of-range page numbers are rejected cleanly.
    - `extract-pages` displays as "Ready" on `/` and links to `/extract-pages`.
    - `npm run lint`, `npm run typecheck`, and `npm run build:webpack` pass.

- [ ] **Task 11: Implement Rotate PDF (`rotate`)**
  - Add `rotate` worker operation supporting 90/180/270-degree rotation for all pages or selected pages, wire `/rotate`, and set `status: "ready"` in `src/lib/tools/registry.ts`.
  - **Done criteria**:
    - Rotated pages preserve orientation in the downloaded PDF without server calls.
    - `rotate` displays as "Ready" on `/` and links to `/rotate`.
    - `npm run lint`, `npm run typecheck`, and `npm run build:webpack` pass.

- [ ] **Task 12: Implement Reorder & Delete Pages (`reorder-delete`)**
  - Add `reorder-delete` worker operation and page-list/thumbnail UI on `/reorder-delete` to reorder or drop pages, and set `status: "ready"` in `src/lib/tools/registry.ts`.
  - **Done criteria**:
    - Pages can be reordered or deleted (preventing deleting all pages) and saved to a new PDF locally.
    - `reorder-delete` displays as "Ready" on `/` and links to `/reorder-delete`.
    - `npm run lint`, `npm run typecheck`, and `npm run build:webpack` pass.

- [ ] **Task 13: Implement PDF to Images (`pdf-to-images`)**
  - Add `pdf-to-images` worker-compatible rendering flow to export pages as PNG or JPG files locally, wire `/pdf-to-images`, and set `status: "ready"` in `src/lib/tools/registry.ts`.
  - **Done criteria**:
    - PDF pages export as readable PNG or JPG images locally with zero uploads.
    - `pdf-to-images` displays as "Ready" on `/` and links to `/pdf-to-images`.
    - `npm run lint`, `npm run typecheck`, and `npm run build:webpack` pass.

- [ ] **Task 14: Implement Page Numbers (`page-numbers`)**
  - Add `page-numbers` worker operation with position, format, and starting number options, wire `/page-numbers`, and set `status: "ready"` in `src/lib/tools/registry.ts`.
  - **Done criteria**:
    - Custom page numbers appear on each page at the chosen corner/margin in the downloaded PDF.
    - `page-numbers` displays as "Ready" on `/` and links to `/page-numbers`.
    - `npm run lint`, `npm run typecheck`, and `npm run build:webpack` pass.

- [ ] **Task 15: Implement Watermark (`watermark`)**
  - Add `watermark` worker operation for text watermark string, opacity, size, and angle, wire `/watermark`, and set `status: "ready"` in `src/lib/tools/registry.ts`.
  - **Done criteria**:
    - Text watermark stamps across all pages with configured opacity/angle in the downloaded PDF.
    - `watermark` displays as "Ready" on `/` and links to `/watermark`.
    - `npm run lint`, `npm run typecheck`, and `npm run build:webpack` pass.

- [ ] **Task 16: Implement Compress PDF (`compress`)**
  - Add `compress` worker operation with clear local compression options and before/after file size readout, wire `/compress`, and set `status: "ready"` in `src/lib/tools/registry.ts`.
  - **Done criteria**:
    - Processed PDF downloads locally with before/after byte sizes displayed and zero uploads.
    - `compress` displays as "Ready" on `/` and links to `/compress`.
    - `npm run lint`, `npm run typecheck`, and `npm run build:webpack` pass.
