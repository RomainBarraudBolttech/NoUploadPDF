<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

Use `npm run build:webpack` when you check the build locally.

## What NoUploadPDF is

NoUploadPDF is a collection of PDF tools that run entirely in the browser. User files are processed locally and never uploaded to a server.

Start from the spec in `docs/requirements.md`, `docs/decisions.md`, and `docs/tasks.md`: tick completed tasks off in `docs/tasks.md`, and update a decision record in `docs/decisions.md` whenever a decision changes.

## Where things live

- `src/app/` — App Router pages, layout, and global styles
- `src/components/` — Shared UI components (`ToolCard`, `ToolIcon`)
- `src/lib/tools/registry.ts` and `src/lib/tools/types.ts` — Tool registry and type definitions

## Verification commands

- `npm run lint` — Run ESLint
- `npm run typecheck` — Run `next typegen` and TypeScript type checking (`tsc --noEmit`)
- `npm run build:webpack` — Verify the local production build with webpack

## Code rules

- Keep new code lines under about 120 characters.
- Do not reformat existing files.
