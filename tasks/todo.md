# Rudiment Kanban — task tracker

Plan: Next.js 16 + Rudiment UI kanban app (Figma `dIVV9moaT4GxrCs349De1r`) on Netlify
(site `rudi-kanban`), Netlify Database (Postgres + Drizzle) and Netlify Identity. Private repo
`somecallmejosh/rudiment-kanban`, auto-deploy on push to `main`.

Decisions: per-user boards · open email sign-up with autoconfirm · seed 3 sample boards on
first login · drag and drop with keyboard support.

## Steps
- [x] 1. Scaffold Next.js 16 app, install deps, `.mcp.json` (Rudiment MCP), `netlify.toml`, `.gitignore`
- [x] 2. Git init → private GitHub repo `somecallmejosh/rudiment-kanban`
- [x] 3. Netlify site `rudi-kanban` + GitHub continuous deployment
- [ ] 4. (User, manual) Enable Identity + autoconfirm in the Netlify UI
- [x] 5. Theme tokens, fonts, theme script, app shell, sidebar, hide-sidebar
- [x] 6. DB schema, migration, seed data + first-login seeding
- [x] 7. Auth: login/signup pages, callback handler, `requireUser`, logout
- [x] 8. Board view: kanban DnD (`applyMove` + tests), view-task dialog, subtasks, status
- [x] 9. Add/edit/delete board + task dialogs with validation
- [x] 10. Responsive (375/768/1440) and light/dark check against Figma
- [x] 11. Docs: `docs/custom-ui.md`, README, review section below
- [x] 12. Push to `main` → deploy → verify in production

## Review
- Verified locally (`netlify dev`, dev auth bypass): seeding, view task, subtask toggle, status
  change, keyboard drag and drop (persisted in Postgres), add-task validation, dark mode,
  hide/show sidebar, and the 768px and 375px layouts incl. the mobile board switcher.
- `lint`, `typecheck`, 7 Vitest tests and `next build` pass.
- Bugs found and fixed while verifying:
  - dnd-kit hydration mismatch: a static board renders before hydration.
  - `/` prerendered as a static logged-out redirect: fixed with `connection()` in `getSessionUser`.
  - The DB client threw at build time without `NETLIFY_DB_URL`: it's now lazy.
- Production: the first deploy served only 404s. The API-created site never got Netlify's
  Next.js runtime, so `@netlify/plugin-nextjs` is now declared in `netlify.toml`. Signed-out `/`
  now redirects to `/login`, and migration `20261204224535_init` is applied.
- Open: step 4 (Identity + autoconfirm), then test sign-up, seeding and per-user isolation in
  production.

## Social card + favicon (2026-12-04)
- [x] `src/app/opengraph-image.tsx`: 1200×630 card, prerendered at build. It shows the kanban mark, a
  board illustration and "Designed with rudiment/ui" with Rudiment's mark. Fonts are vendored in
  `src/app/_og/`; their loader is `"use cache"`, otherwise cacheComponents makes the route dynamic.
- [x] Root layout: `metadataBase` from Netlify's `URL`, OG fields, `twitter.card = summary_large_image`.
- [x] `src/app/icon.svg` replaces Next's default `favicon.ico`; `apple-icon.tsx` makes the 180px PNG.
- [x] typecheck, lint and build pass; image, icons and meta tags checked on `next start`.
- [x] Deployed (`ae636d2`): live `og:image` is absolute and the image, `icon.svg` and `apple-icon` all return 200.
