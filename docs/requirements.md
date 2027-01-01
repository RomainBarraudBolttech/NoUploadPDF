# NoUploadPDF Product Requirements Document (PRD)

## Product Goal

NoUploadPDF is a collection of browser-based PDF tools that process documents locally on the visitor's device so user files never leave their computer.

## Target Personas

1. **Asha (Loan Applicant)** — Needs to merge two bank statements into one ordered PDF for a loan application without uploading sensitive financial records to a third-party server. Primary tool: **Merge PDF** (`/merge`).
2. **Ravi (Client Services / Freelancer)** — Needs to sign a client's form and send it back the same day without creating an account or printing and scanning. Primary tool: **Sign PDF** (`/sign`).
3. **Meera (Student / Researcher)** — Needs to turn photos of her handwritten notes (JPG/PNG) into a single clean PDF to organize or share. Primary tool: **Images to PDF** (`/images-to-pdf`).

## Visual Identity

Taken from `src/components/ToolCard.tsx`, `src/app/page.tsx`, and `src/app/globals.css`:

- **One primary accent colour**: Tailwind `sky-700` (`#0069a8`) for tool and step icon foregrounds, paired with `sky-600` (`#0084d1`) for active focus outlines and `sky-50` / `sky-100` for icon container tints.
- **Neutrals**: `slate-50` (`#f8fafc`) page background, `white` card surfaces, and `slate-900` (`#0f172a`) text and header emblem.
- **Status indicators**: `emerald` (`emerald-50` to `emerald-800`) reserved strictly for the "100% browser-based" privacy badge, trust checkmarks, and "Ready" tool status pills.

## Home Page & Global Navigation

- **First-screen clarity and tool visibility**: When a visitor lands on `/`, the first screen must immediately communicate what NoUploadPDF does (free, browser-local PDF tools with zero uploads) and show every tool (all 11 tools across the four groups) without scrolling on a standard desktop viewport.
- **Global top navigation menu**: Every page shares a top navigation bar containing:
  - The site brand linking to `/`.
  - One dropdown menu per tool group (`Organize`, `Convert`, `Edit`, `Optimize`), generated from `TOOL_GROUPS` and `TOOLS` in `src/lib/tools/registry.ts` so every tool route is accessible from any page.
  - An **About** link to `/about`.
- **About page (`/about`)**: A dedicated page explaining how browser-local PDF processing works and why user files never leave the device, moving detailed explanatory copy off the home page's first screen.

## Functional Scope: The 11 PDF Tools

All tools are defined in `src/lib/tools/registry.ts` and displayed on the home page across four groups:

### Organize (`organize`)

1. **Merge PDF** (`id: "merge"`, `/merge`) — Combine multiple PDF files into one ordered document.
2. **Split PDF** (`id: "split"`, `/split`) — Divide a PDF into separate files by page ranges.
3. **Extract Pages** (`id: "extract-pages"`, `/extract-pages`) — Pull selected pages out into a clean new PDF.
4. **Rotate PDF** (`id: "rotate"`, `/rotate`) — Turn individual pages or rotate an entire document.
5. **Reorder & Delete Pages** (`id: "reorder-delete"`, `/reorder-delete`) — Rearrange pages freely or remove ones you do not need.

### Convert (`convert`)

6. **Images to PDF** (`id: "images-to-pdf"`, `/images-to-pdf`) — Convert JPG and PNG images into a single PDF file.
7. **PDF to Images** (`id: "pdf-to-images"`, `/pdf-to-images`) — Export PDF pages as crisp PNG or JPG image files.

### Edit (`edit`)

8. **Page Numbers** (`id: "page-numbers"`, `/page-numbers`) — Add clean, customizable numbering to every page.
9. **Watermark** (`id: "watermark"`, `/watermark`) — Stamp subtle text watermarks across your PDF pages.
10. **Sign PDF** (`id: "sign"`, `/sign`) — Draw or place your signature onto any document page.

### Optimize (`optimize`)

11. **Compress PDF** (`id: "compress"`, `/compress`) — Shrink PDF file size locally without uploading anything.

## Non-Functional Requirements

- **Privacy**: Files never leave the browser. No file bytes, filenames, or document contents may be sent over the network, stored on a server, or included in telemetry.
- **Speed**: Operations run locally inside a Web Worker so there is no upload/download wait and the UI remains responsive during processing.
- **Simplicity**: Zero friction—no account, no sign-up, no paywall, and a consistent choose-configure-download flow.
- **Cost**: Architecture and hosting must fit comfortably within Vercel's free Hobby plan (static assets and lightweight Next.js pages, zero server-side PDF compute or file storage).

## Out of Scope

- Password protect and password unlock (PDF encryption/decryption).
- User accounts, authentication, profiles, or cloud document history.
- Optical Character Recognition (OCR).
