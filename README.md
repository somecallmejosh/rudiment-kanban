# Rudiment Kanban

A kanban task manager built with **Next.js 16** and **[Rudiment UI](https://rudiment-ui.netlify.app)**.
It is hosted on **Netlify** and uses **Netlify Database** (Postgres, through Drizzle) and
**Netlify Identity** (auth).

- Production: https://rudi-kanban.netlify.app
- Design: Figma "kanban-task-management-web-app"
- Custom UI built outside Rudiment, and why: [`docs/custom-ui.md`](docs/custom-ui.md)

## Features

- Email sign-up and log-in with Netlify Identity. Each user sees only their own boards.
- New accounts get three sample boards once, on first login.
- Boards: create, rename, add/remove/reorder columns, delete.
- Tasks: create, edit, delete, subtasks with checkboxes, change status.
- Drag and drop within and between columns, by mouse or keyboard (Space, then arrow keys).
- Light and dark themes; a hideable sidebar; mobile, tablet and desktop layouts.

## Stack

| Concern | Choice |
| --- | --- |
| UI | `rudiment-ui` components, themed via `--rudi-*` tokens (`src/styles/theme.css`); Tailwind v4 for layout glue |
| Data | `@netlify/database` + `drizzle-orm@beta` (`drizzle-orm/netlify-db`), schema in `src/db/schema.ts` |
| Mutations | Server Actions in `src/app/actions/kanban.ts`; every query checks board ownership |
| Auth | `@netlify/identity`; `requireUser()` in `src/lib/auth.ts` |
| Tests | Vitest (`src/lib/kanban.test.ts`) |

## Local development

Prerequisites:
- Node 22.
- The Netlify CLI, logged in and linked to the site (`netlify link`).

```bash
npm install
cp .env.example .env.local        # DEV_AUTH_BYPASS=1
netlify dev                       # http://localhost:8888, starts a local Postgres
netlify database migrations apply # first run, and after adding migrations
```

**Auth in local dev.** Netlify Identity doesn't run under `netlify dev`. With
`DEV_AUTH_BYPASS=1`, `requireUser()` returns a fixed `dev-user` instead. This only works when
`NODE_ENV=development`, so production builds can never use it. Test real sign-up and login on a
deploy preview.

## Database changes

1. Edit `src/db/schema.ts`.
2. Run `npx drizzle-kit generate --name <change>`. It writes SQL into
   `netlify/database/migrations/`.
3. Run `netlify database migrations apply` locally, then commit the migration.
4. Netlify applies the migration on the next deploy.

Never run `drizzle-kit push` or `drizzle-kit migrate` against the hosted database, and never
edit a migration that has already been applied.

## Scripts

| Script | Does |
| --- | --- |
| `npm run lint` | ESLint |
| `npm run typecheck` | `tsc --noEmit` |
| `npm test` | Vitest |
| `npm run build` | Production build |
| `npm run icons` | Re-bundles Iconify icons used in `src` into `src/rudiment-icons.json`; run after adding an icon |

## Deployment

The GitHub repo is linked to the Netlify site `rudi-kanban`, so every push to `main` deploys to
production. `NETLIFY_DB_URL` is injected by Netlify, and no other environment variables are
needed.

One-time setup in the Netlify UI:
1. Enable Identity: https://app.netlify.com/projects/rudi-kanban/identity
2. Turn on autoconfirm (Identity → Emails → Confirmation template), so new users are logged in
   right after sign-up.

## Rudiment MCP server

`.mcp.json` registers Rudiment's MCP server (`npx --no rudiment-ui-mcp`), which ships inside the
`rudiment-ui` package. Claude Code picks it up in this folder, and `/mcp` shows its status.
