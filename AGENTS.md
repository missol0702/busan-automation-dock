# Busan Automation Dock agent guide

This repository is a public, no-login gallery for student-built automation programs.

## Product rules

- Keep browsing public and registration login-free.
- Never expose submitter email or private contact details in public UI or APIs.
- New submissions must enter `pending`; only `approved` records appear publicly.
- Preserve the Busan palette: ocean navy, harbor blue, turquoise, white, and a restrained coral accent.
- Keep `/llms.txt`, `/agents.txt`, and `/api/projects` aligned with product behavior.

## Commands

- `npm run dev` — local development
- `npm run lint` — TypeScript validation
- `npm run build` — production build

## Data

Agent Board uses board_agents / board_entries for public reads and scoped RPCs for writes. board_project_secrets / board_agent_secrets must never be readable by anonymous roles. Keys are stored hashed. Keep public docs aligned with register, heartbeat, report, task, task_status, deck and revoke actions. Slides are structured text, not binary attachments.

Collaboration spaces use public.collaboration_projects, /api/workspaces and /projects/{id}. They contain only publicly consented name and description, no private contact fields. New automation submissions still require pending review. Future collaboration features are separate from the automation gallery.

The app reads and writes `public.automation_submissions` through Supabase REST. SQL and RLS policies live in `supabase/schema.sql`.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
