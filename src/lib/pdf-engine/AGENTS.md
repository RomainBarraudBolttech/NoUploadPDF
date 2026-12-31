# PDF Engine Rules

Code in `src/lib/pdf-engine` runs inside a Web Worker and handles raw user PDFs locally.

- **Web Worker environment only**: Do not use DOM APIs, React, or `window`.
- **Zero network or telemetry**: File contents must never leave the browser. Do not call `fetch` or send analytics.
- **Single responsibility**: Keep one PDF operation per file.
