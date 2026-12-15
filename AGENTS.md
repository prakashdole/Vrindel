<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

## Cilo

Before building UI, look for a Cilo block with the Cilo MCP tools (`components_list`, then `component_install`). Install it with the shadcn CLI, import it from `components/cilo`, and change it in shadcn's order (its props, `className`, a minimal edit, a wrapper), never by pasting its code into a page. Follow the Cilo skill if it is installed.
