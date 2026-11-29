# Eqence agent status

## Current run
Started 2026-11-29 08:36 Muscat (UTC+4). Status: IN PROGRESS.

## Last run
Started 2026-11-29 02:36 Muscat (UTC+4), finished 2026-11-29 02:47 Muscat. Status: FINISHED.

### Audited
- main 9d3b7ac: pnpm install, type check, build, 86 unit tests and 66 integration tests (local throwaway Postgres 16,
  outside services stubbed) all clean.
- Read the admin, CMS, account and public API routes again for id handling: GET, PATCH and DELETE
  /api/v1/admin/blog/:id passed any string to a uuid column and answered 500 (admin only, so low impact).
- README.md was still the generic template text. No lint step existed; ESLint found 14 problems, including four
  unreferenced Supabase era client files (OrganizationContext, ResponseApprovalContext with local only approve,
  LocationSwitcher, types/org).
- Live: www.eqence.com /, /pricing, /faq, /about, /contact, /demo, /blog, /app, robots.txt, sitemap.xml, llms.txt all 200.
  api.eqence.com still does not answer (csb-fra paused).

### Fixed and merged (merge commits, code only)
- PR #7 `agent/20261129-admin-blog-ids`: uuid check (404) on the three admin blog :id routes. Integration test shows
  500 before, 404 after. Merged as 497c6f1. Takes effect at the next API server deploy.
- PR #8 `agent/20261129-readme`: real README (product, layout, install, build, test, test:int, migrate, deploy;
  variable names only). Merged as 2e50d74.
- PR #9 `agent/20261129-eslint`: `pnpm lint` (ESLint 9 flat config, recommended JS and TS rules, React hooks rules,
  no formatting rules). Fixed all 14 findings, removed the four dead files. Merged as 68afce4.
- After the merges, main 68afce4: lint, check, build, 86 unit tests and 67 integration tests all pass.

### Verified live
- Vercel project `eqence` production is still 58bb7ba (created by Fathi). No deployment was created for any agent push
  since then. Live site unchanged and healthy; PRs #2, #6, #8 and #9 are merged but the web part is not live.

### Open pull requests
- None. Old remote branches with no open PR left untouched: feat/outreach-unsubscribe, fix/function-and-tap,
  fix/site-claims, fix/videos-wait-for-setting, merge/engine.

### Needs Fathi
1. api.eqence.com is down because csb-fra is paused. Sign up, sign in, the dashboard, the site assistant, the demo and the
   blog list cannot work live until it is back. Agent will not touch it. PRs #4 and #7 need an API deploy once it is back.
2. Vercel does not build agent pushes to main. Redeploy main (now 68afce4) in the Vercel dashboard, or check the
   project's Git settings so commits from the agent build. Until then PRs #2, #6 and #9 are not live.
3. GitHub repo homepage field points at https://eqence-enterprise.vercel.app (DEPLOYMENT_NOT_FOUND). Consider
   https://www.eqence.com.
4. Supabase organization unpaid: recorded as blocked; no action taken.
5. Before the API deploy: confirm the production WEB_ORIGINS lists every site origin the app is used from, since PR #4
   refuses writes from any other origin.
6. The agent's GitHub CLI token in this environment is invalid; pushes and PRs work through git and the GitHub
   connector, so nothing is blocked.

### Next steps for the next run
1. Check Vercel for a build of 68afce4 or later; if live, verify the public pages, /app loading its chunk, and the
   "could not reach Eqence" message on sign in while the API is down. Revert at once if anything breaks.
2. Read docs/intended-schema.md against the code for advertised but missing features (approval workflow states,
   assignments, SLA) and list which ones the live app or site copy promise.
3. Add unit tests for client pages with logic but no tests (Connections, BrandVoice, Sequences forms) where practical.
4. Consider adding a CI workflow (GitHub Actions: install, lint, check, test) so every PR is checked automatically.
5. Review apps/worker (outbox retries, publish failure handling) and add tests for its handlers with stubbed connectors.

## Previous run
Started 2026-11-28 20:36 Muscat (UTC+4), finished 2026-11-28 20:46 Muscat. Status: FINISHED.

### Audited
- main 354a87b and later: pnpm install, type check, build and 86 unit tests all clean. No lint script (unchanged).
- Integration suite (apps/api/test-int, 66 tests) run for the first time by the agent, against a local throwaway Postgres 16.
  On a clean main 16 failed, all because the required test settings were not documented (rate limit, price ladder,
  partner secret, FILE_DIR). With them, 66 of 66 pass. No real third party service is called (Judge.me and AI stubbed).
- Found: malformed ids on connection, draft and reply routes returned 500; writes on those routes and on brand voice
  had no same-site Origin check (CRM, account and admin routes already had one).
- Public copy in client/src and the prerender: no em or en dash characters in customer facing strings.
- Live: www.eqence.com /, /pricing, /faq, /about, /contact, /demo, /blog, /app, robots.txt, sitemap.xml, llms.txt all 200.
  api.eqence.com still does not answer (csb-fra paused).

### Fixed and merged (merge commits, code only)
- PR #4 `agent/20261128-route-guards`: uuid check (404) and same-site Origin check (403) on /api/v1/connections/*,
  /interactions/:id/draft, /responses/:id* and PUT /brand-voice. Integration test proves 500 before, 404/403 after, and
  that a refused write changes nothing. Merged as 033b3bd. Takes effect at the next API server deploy.
- PR #5 `agent/20261128-test-int-script`: `pnpm --filter ./apps/api test:int` (apps/api/scripts/test-int.sh) runs the
  integration suite with its test-only settings against DATABASE_URL. Merged as 354a87b.
- PR #6 `agent/20261128-split-app-bundle`: app and admin pages lazy loaded; main script 556 kB to 371 kB. Browser check
  of /, /faq, /app/sign-in, /app, /app/admin and a 404 path with no page errors. Merged as 9d3b7ac.

### Verified live
- Vercel project `eqence` production is still 58bb7ba (created by Fathi). No deployment was created for any agent push
  (9859ac2, c229e16, 033b3bd, 354a87b, 9d3b7ac). Live site unchanged and healthy; PRs #2 and #6 are merged but not live.

### Open pull requests
- None. Old remote branches with no open PR left untouched: feat/outreach-unsubscribe, fix/function-and-tap,
  fix/site-claims, fix/videos-wait-for-setting, merge/engine.

### Needs Fathi
1. api.eqence.com is down because csb-fra is paused. Sign up, sign in, the dashboard, the site assistant, the demo and the
   blog list cannot work live until it is back. Agent will not touch it. PR #4 needs an API deploy once it is back.
2. Vercel does not build agent pushes to main. Redeploy main (now 9d3b7ac) in the Vercel dashboard, or check the
   project's Git settings so commits from the agent build. Until then PRs #2 and #6 are not live.
3. GitHub repo homepage field points at https://eqence-enterprise.vercel.app (DEPLOYMENT_NOT_FOUND). Consider
   https://www.eqence.com.
4. Supabase organization unpaid: recorded as blocked; no action taken.
5. Before the API deploy: confirm the production WEB_ORIGINS lists every site origin the app is used from (for example a
   beta origin), since PR #4 now refuses writes from any other origin, as CRM and account writes already did.

### Next steps for the next run
1. Check Vercel for a build of 9d3b7ac or later; if live, verify the public pages, /app loading its chunk, and the
   "could not reach Eqence" message on sign in while the API is down. Revert at once if anything breaks.
2. Add a lint step: ESLint flat config for client and apps/api (or `prettier --check` as a first step) and a `lint` script.
3. README.md is still the generic template scaffold text, not Eqence; write a real README (what it is, workspace layout,
   how to run, test, test:int, migrate) with no claims beyond what the code does.
4. Read docs/intended-schema.md against the code for advertised but missing features.
5. Add unit tests for client pages with logic but no tests (Connections, BrandVoice forms) where practical.

