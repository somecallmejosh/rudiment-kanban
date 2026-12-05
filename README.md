# Kanban · built with Rudiment UI

A full-stack kanban task manager built to test [Rudiment UI](https://rudiment-ui.netlify.app) on a
real product design. Claude Code built it from a Figma file, using Rudiment's components, its MCP
server and its `llms.txt` docs. The gaps it found feed the next Rudiment UI releases.

- **Live app:** https://rudi-kanban.netlify.app
- **Rudiment UI project write-up:** [joshuabriley.com/projects/rudiment-ui](https://joshuabriley.com/projects/rudiment-ui/)
- **Every departure from Rudiment, and why:** [`docs/custom-ui.md`](docs/custom-ui.md)

## Frontend Mentor

The design comes from the
[Kanban task management web app challenge](https://www.frontendmentor.io/challenges/kanban-task-management-web-app-wgQLt-HlbB)
on [Frontend Mentor](https://www.frontendmentor.io). Thank you to the Frontend Mentor team. Their
challenges ship complete Figma files with a design system, light and dark modes, and mobile,
tablet and desktop layouts. That makes them a good test of a component library against a design
it was not drawn for. The Figma file is part of the challenge and is not linked from this repo.

## Purpose

Rudiment UI is a React component library built on React Aria. A component library is easiest to
judge on an app it did not anticipate, and a kanban board is a hard one: drag and drop, nested
dialogs, dense forms and a layout that changes at each breakpoint. This project answers three
questions about Rudiment:

- Can an AI agent build a production app with it, using only the package's own docs and MCP server?
- How much of a third-party design can the components and theme tokens produce?
- Which components or props are missing?

Each workaround in this app is a candidate for a Rudiment feature.

## Features

- Email sign-up and log-in with Netlify Identity. Each user sees only their own boards.
- New accounts get three sample boards once, on first login.
- Boards: create, rename, add/remove/reorder columns, delete.
- Tasks: create, edit, delete, subtasks with checkboxes, change status.
- Drag and drop within and between columns, by mouse or keyboard (Space, then arrow keys).
- Light and dark themes; a hideable sidebar; mobile, tablet and desktop layouts.

## Build process

Claude Code built the app in one working session on December 4, 2026. The brief in
[`INSTRUCTIONS.md`](INSTRUCTIONS.md) asked for Rudiment components wherever possible, and a
written record of anything built outside them. The steps were:

1. **Read the design.** Claude used the Figma MCP server to pull the design system variables,
   component details and screenshots for each screen and breakpoint.
2. **Plan.** Claude asked about the open product questions before writing code. The answers set
   per-user boards, open sign-up with autoconfirm, sample boards on first login, and keyboard
   support for drag and drop. The plan is in [`tasks/todo.md`](tasks/todo.md).
3. **Build.** Claude called the Rudiment MCP server (`get_conventions`, `get_component`) for
   exact props before using each component, and wrote custom CSS only where Rudiment had no fit.
4. **Verify.** Claude checked every flow locally at 375, 768 and 1440px in light and dark mode,
   and ran lint, typecheck, unit tests and a production build.
5. **Deploy.** Claude created the private GitHub repo and the Netlify site, applied the database
   migration, and checked the production deploy.

Verification caught three bugs before release, and the first deploy caught a fourth:

- dnd-kit generates ids from a global counter, so server and client markup never matched. The
  board now renders a static copy during hydration, then mounts the interactive board.
- `/` was prerendered as a static logged-out redirect. `connection()` now makes it per-request.
- The database client threw at build time without `NETLIFY_DB_URL`. It now connects lazily.
- The first production deploy served only 404s, because the site was created through the API and
  never got Netlify's Next.js runtime. `netlify.toml` now declares `@netlify/plugin-nextjs`.

## Decisions made during the build

- **Theme with tokens, not overrides.** The Figma variables map onto Rudiment's `--rudi-*` tokens
  in `src/styles/theme.css`. Components are not restyled one by one.
- **Pure move logic, tested.** Drag-and-drop reordering lives in a pure `applyMove` function with
  Vitest coverage, separate from the UI.
- **Ownership checked on every write.** Mutations are Server Actions, and each query confirms the
  board belongs to the signed-in user.
- **Drizzle migrations only.** Schema changes go through generated migration files. Nothing is
  pushed directly to the hosted database.
- **Safe local auth.** Netlify Identity doesn't run under `netlify dev`, so a dev-only bypass
  returns a fixed user. It works only when `NODE_ENV=development`.
- **No theme flash.** A small inline script applies the saved theme, or the OS preference, before
  first paint.
- **Log Out added.** The design has no auth, so Claude added Log Out under "Hide Sidebar" and in
  the mobile board switcher.
- **Pinned version.** Rudiment is pre-1.0, so the app records the version it was built against
  (`0.13.0`) in `docs/custom-ui.md`.

## Departures from Rudiment UI

Claude used a Rudiment component wherever one matched the design: `RudiAppShell`, `RudiTopBar`,
`RudiNavItem`, `RudiKanbanBoard` and `RudiKanbanCard`, `RudiDialog`, `RudiMenu`, `RudiForm`,
`RudiInput`, `RudiTextarea`, `RudiSelect`, `RudiCheckbox`, `RudiSwitch`, `RudiButton`,
`RudiIconButton`, `RudiEmptyState`, `RudiAlert`, `RudiLink` and `rudiToast`. It built the pieces
below with plain HTML and CSS, or added CSS on top of a Rudiment component.
[`docs/custom-ui.md`](docs/custom-ui.md) has the details.

| Feature                      | Approach                                                             | Rudiment gap                                                                                        |
| ---------------------------- | -------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------- |
| Hideable sidebar             | CSS over `RudiAppShell`, with the choice saved in `localStorage`     | The shell always shows the sidebar on wide screens and turns it into a drawer at a hard-coded 900px |
| Mobile board switcher        | Custom trigger that opens a `RudiDialog` pinned under the header     | The shell's drawer can't be restyled into the design's dropdown panel                               |
| Column dots and "(n)" counts | CSS pseudo-elements on Rudiment's kanban classes                     | `RudiKanbanBoard` has no custom column header                                                       |
| "+ New Column" ghost column  | A sibling button inside the board's scroll wrapper                   | `RudiKanbanBoard` has no trailing slot                                                              |
| Clickable cards              | A full-size button inside each card; the grip stays the drag handle  | `RudiKanbanCard` has no `onPress`                                                                   |
| Subtask and column rows      | `RudiInput` with visually hidden labels in a `fieldset` and `legend` | `RudiInput` always shows its label                                                                  |
| Logo and theme toggle        | Small SVG and layout components around `RudiSwitch`                  | `RudiBrand` expects an image asset                                                                  |

The design also has smaller differences. The drag grip shows on every card. `RudiDialog` keeps its
close button, and the task menu sits beside it. Field errors appear below the field rather than
inside it on the right.

## Benefits

### Time

The build went from an empty folder to a deployed app with auth, a database, drag and drop and
every Figma screen in one session. Rudiment removed most of the UI work. Dialogs, menus, form
fields, selects, checkboxes, switches, toasts and the kanban board itself came with their states
and behavior already built. The MCP server and `llms.txt` gave Claude exact props and conventions
(`onPress`, value-based `onChange`, required `label` props), so it didn't guess at the API.

### Accessibility

Rudiment's interactive components use React Aria. Keyboard support, focus management and ARIA
semantics come from the library for dialogs, menus, selects and form fields. The custom pieces
follow the same standard:

- Drag and drop works from the keyboard: focus a card's grip, press Space, then use the arrow keys.
- Every form field has an accessible name. Where the design shows one heading for a list of inputs,
  each input keeps a real label ("Subtask 1", "Column 2") that is hidden visually, and the list
  sits in a `fieldset` with a `legend`.
- The mobile board switcher is a `RudiDialog`, so it gets a focus trap, Escape handling and
  dismiss-on-outside-click.
- Claude kept `RudiDialog`'s close button even though the design has none, so every dialog has a
  visible, focusable way out.
- Clickable cards are real `<button>` elements, not clickable `div`s.

### Feedback for Rudiment UI

The departures table lists Rudiment's gaps against a real design: a configurable app shell
breakpoint and a hideable sidebar, custom kanban column headers, a trailing board slot, a card
`onPress`, and a hidden-label option for inputs. Each one has a working implementation in this
repo to compare against.

## Stack

| Concern   | Choice                                                                                                       |
| --------- | ------------------------------------------------------------------------------------------------------------ |
| UI        | `rudiment-ui` components, themed via `--rudi-*` tokens (`src/styles/theme.css`); Tailwind v4 for layout glue |
| Framework | Next.js 16 App Router                                                                                        |
| Data      | `@netlify/database` + `drizzle-orm@beta` (`drizzle-orm/netlify-db`), schema in `src/db/schema.ts`            |
| Mutations | Server Actions in `src/app/actions/kanban.ts`; every query checks board ownership                            |
| Auth      | `@netlify/identity`; `requireUser()` in `src/lib/auth.ts`                                                    |
| Tests     | Vitest (`src/lib/kanban.test.ts`)                                                                            |
| Hosting   | Netlify, with continuous deploys from `main`                                                                 |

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

| Script              | Does                                                                                            |
| ------------------- | ----------------------------------------------------------------------------------------------- |
| `npm run lint`      | ESLint                                                                                          |
| `npm run typecheck` | `tsc --noEmit`                                                                                  |
| `npm test`          | Vitest                                                                                          |
| `npm run build`     | Production build                                                                                |
| `npm run icons`     | Re-bundles Iconify icons used in `src` into `src/rudiment-icons.json`; run after adding an icon |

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
