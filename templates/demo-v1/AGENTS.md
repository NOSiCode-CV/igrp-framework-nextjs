# Agent instructions — IGRP Next.js template

This project is built on the IGRP framework (`@igrp/framework-next`,
`@igrp/framework-next-ui`, `@igrp/framework-next-auth`,
`@igrp/igrp-framework-react-design-system`).

## Required reading

All agent rules live in one place — `.agents/`. Read these before touching code:

- **`.agents/rules/ui.md`** — design-system hard rules, three-layer picker,
  component cheat sheet. Required before any work in `src/**/*.{ts,tsx}`.
- **`.agents/rules/permissions.md`** — permission gating. There is **no
  default-deny**: an ungated page is fully open and deep-linkable. Required
  before adding any page or server action.
- **`.agents/skills/igrp-design-system/SKILL.md`** — the full component
  reference and source-verified prop shapes. Required before writing any form,
  table, chart, modal, or design-system import. Deep references for the heavy
  families are under `.agents/skills/igrp-design-system/references/` — load
  only the one relevant to your task.

@.agents/rules/ui.md
@.agents/rules/permissions.md

`.agents/README.md` explains the layout and how the tool-specific bridge files
relate to it. Put rule content in `.agents/rules/`, never in a bridge.

## Project shape

- `src/app/` — Next.js App Router routes.
- `src/app/(igrp)/layout.tsx` — runs auth checks, loads session, wraps the route
  group in `IGRPLayoutFull`.
- `src/proxy.ts` — NextAuth session validation (Next.js 16 proxy), honors
  `IGRP_PREVIEW_MODE` / `AUTH_PROVIDER=none`.
- `src/igrp.template.config.ts` — assembles the IGRP runtime config via
  `igrpBuildConfig`.
- `src/actions/igrp/` — server actions; `src/app/api/auth/*` holds NextAuth
  routes.

For Claude-Code-specific guidance see `CLAUDE.md`.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
