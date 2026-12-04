# Rudiment Kanban — task tracker

Plan: Next.js 16 + Rudiment UI kanban app (Figma `dIVV9moaT4GxrCs349De1r`) on Netlify
(site `rudi-kanban`), Netlify Database (Postgres + Drizzle) and Netlify Identity. Private repo
`somecallmejosh/rudiment-kanban`, auto-deploy on push to `main`.

Decisions: per-user boards · open email sign-up with autoconfirm · seed 3 sample boards on
first login · drag and drop with keyboard support.

## Steps
- [x] 1. Scaffold Next.js 16 app, install deps, `.mcp.json` (Rudiment MCP), `netlify.toml`, `.gitignore`
- [x] 2. Git init → private GitHub repo `somecallmejosh/rudiment-kanban`
- [ ] 3. Netlify site `rudi-kanban` + GitHub continuous deployment
- [ ] 4. (User, manual) Enable Identity + autoconfirm in the Netlify UI
- [ ] 5. Theme tokens, fonts, theme script, app shell, sidebar, hide-sidebar
- [ ] 6. DB schema, migration, seed data + first-login seeding
- [ ] 7. Auth: login/signup pages, callback handler, `requireUser`, logout
- [ ] 8. Board view: kanban DnD (`applyMove` + tests), view-task dialog, subtasks, status
- [ ] 9. Add/edit/delete board + task dialogs with validation
- [ ] 10. Responsive (375/768/1440) and light/dark check against Figma
- [ ] 11. Docs: `docs/custom-ui.md`, README, review section below
- [ ] 12. Push to `main` → deploy → verify in production

## Review
_(filled in at the end)_
