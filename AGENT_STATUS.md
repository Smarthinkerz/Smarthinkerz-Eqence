# Eqence agent status

## Current run
Started 2026-11-29 14:36 Muscat (UTC+4). Status: IN PROGRESS.

## Last run
Started 2026-11-29 08:36 Muscat (UTC+4), finished 2026-11-29 08:52 Muscat. Status: FINISHED.

### Audited
- main 68afce4: pnpm install, lint, type check, build, 86 unit tests and 67 integration tests (local throwaway
  Postgres 16, outside services stubbed) all clean.
- Read apps/worker (outbox, job handlers). Found: when publishing an approved reply kept failing with a network
  error or 5xx, the job was dead-lettered after 6 attempts but the reply stayed "approved". The inbox only shows
  draft, pending and failed replies, so the reply silently vanished with no error. The worker handlers had no tests,
  and the worker's own integration test (apps/worker/test-int) was not run by the test:int script.
- No CI existed: nothing checked pull requests automatically.
- Live: www.eqence.com /, /pricing, /faq, /about, /contact, /demo, /blog, /app, robots.txt, sitemap.xml, llms.txt all 200.
  api.eqence.com still does not answer (csb-fra paused).

### Fixed and merged (merge commits, code only)
- PR #10 `agent/20261129-worker-publish-final`: the outbox tells each handler its attempt number and whether it is the
  last; on the last attempt a failing publish marks the reply failed with the error, so the inbox shows "Posting
  failed ... Edit and try again." Handlers take the Judge.me connector, credential loader and fetch as optional
  overrides for tests. New worker integration tests (publish success, 4xx, 5xx retry, 5xx on last attempt, reply no
  longer approved, failed sync, alert mail escaping and errors), no outbound requests; the last attempt test fails
  without the fix. test:int now runs the worker suite too. Merged as 9467132. Takes effect at the next worker deploy.
- PR #11 `agent/20261129-ci`: GitHub Actions CI (.github/workflows/ci.yml) on every pull request and push to main:
  install, lint, check, build, worker build, unit tests, schema migrate, integration tests on a Postgres 16 service.
  No secrets. Green on the PR and on main 0eb8e5b. README updated. Merged as 0eb8e5b.
- After the merges, main 0eb8e5b: lint, check, build, 86 unit tests and 79 integration tests all pass (locally and in CI).

### Verified live
- Vercel project `eqence` production is still 58bb7ba (created by Fathi). No deployment was created for any agent push.
  Live pages rechecked after the merges: all 200, unchanged.

### Open pull requests
- None. Old remote branches with no open PR left untouched: feat/outreach-unsubscribe, fix/function-and-tap,
  fix/site-claims, fix/videos-wait-for-setting, merge/engine.

### Needs Fathi
1. api.eqence.com is down because csb-fra is paused. Sign up, sign in, the dashboard, the site assistant, the demo and the
   blog list cannot work live until it is back. Agent will not touch it. PRs #4, #7 (API) and #10 (worker) need a server
   deploy once it is back.
2. Vercel does not build agent pushes to main. Redeploy main (now 0eb8e5b) in the Vercel dashboard, or check the
   project's Git settings so commits from the agent build. Until then PRs #2, #6 and #9 are not live.
3. GitHub repo homepage field points at https://eqence-enterprise.vercel.app (DEPLOYMENT_NOT_FOUND). Consider
   https://www.eqence.com.
4. Supabase organization unpaid: recorded as blocked; no action taken.
5. Before the API deploy: confirm the production WEB_ORIGINS lists every site origin the app is used from, since PR #4
   refuses writes from any other origin.
6. Optional: in GitHub branch protection for main, require the new "CI / check" status before merging.

### Next steps for the next run
1. Check Vercel for a build of 0eb8e5b or later; if live, verify the public pages, /app loading its chunk, and the
   "could not reach Eqence" message on sign in while the API is down. Revert at once if anything breaks.
2. Read docs/intended-schema.md against the code for advertised but missing features (approval workflow states,
   assignments, SLA) and list which ones the live app or site copy promise.
3. Add unit tests for client pages with logic but no tests (Connections, BrandVoice, Sequences forms) where practical.
4. Worker: publish is not idempotent if the store accepts the reply but the database update then fails (a retry could
   post twice); consider recording an attempt marker before calling the store. Also add tests for the hourly
   maintenance queries in apps/worker/src/index.ts (move them into a testable function).
5. Review the old unmerged branches (feat/outreach-unsubscribe, merge/engine) and report what, if anything, is worth
   carrying over; do not merge anything touching payments.

## Previous run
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
