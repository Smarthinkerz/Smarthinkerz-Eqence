# Eqence agent status

## Current run
Started 2026-12-01 02:36 Muscat (UTC+4). Status: IN PROGRESS.

## Last run
Started 2026-11-30 20:36 Muscat (UTC+4), finished 2026-11-30 20:55 Muscat. Status: FINISHED.

### Audited
- main 52e599a: pnpm install, lint, type check, build, worker build, API build, 102 unit tests and 96 integration
  tests (local throwaway Postgres 16, outside services stubbed) all clean. No open PRs, no new comments or issues
  from Fathi (Needs Fathi 7 and 10 still unanswered).
- Accessibility (previous next step 3): axe (WCAG 2 A and AA plus best practice) on the built site with outside
  requests blocked. No contrast, form label or alt text failures. Found: once React took over from the prerendered
  HTML, no public page had a main landmark (screen reader users could not jump to the content), content sat outside
  landmarks, and footer column titles were h4 under h2 (heading levels skipped); sign in and reset password also had
  no main landmark; no skip link (fixed, PR #27).
- Docs (previous next step 5): README accurate but had no record of the request limits from PRs #17, #23, #25 or the
  chat and demo limits (fixed, PR #28). docs/intended-schema.md is labeled as not live; still accurate.

### Fixed and merged (merge commits, code only, CI green on each)
- PR #27 `agent/20261130-a11y-landmarks`: one <main id="main"> on every public layout (home and pricing, about,
  contact, demo, FAQ, blog, blog post, privacy, terms, 404) and on sign in and reset password; "Skip to content"
  link as the first Tab stop (English, Japanese, Arabic), hidden until focused; footer titles h4 to h2, same look.
  axe after: 0 violations on 12 routes. Keyboard checked in a browser. New client/src/components/landmarks.test.ts
  (7 tests, fails without the fix). Merged as 69f24f6.
- PR #28 `agent/20261130-readme-limits`: README "Request limits" table (auth, two factor lockout, reset emails,
  connect, sync, drafts, blog AI, site assistant, demo). New test/readme-limits.test.ts (3 tests) fails when a
  README number drifts from the code. Merged as 65507ff.
- After the merges, main 65507ff: lint, check, build, 112 unit tests and 96 integration tests pass locally.

### Verified live
- Vercel project `eqence` production is still 58bb7ba (created by Fathi). No deployment was created for any agent
  push. www.eqence.com /, /pricing, /faq, /about, /contact, /demo, /blog, /app, robots.txt, sitemap.xml, llms.txt all
  200; api.eqence.com /health ok with db up. Nothing to revert.

### Open pull requests
- None. Branch feat/outreach-unsubscribe has no PR (see Needs Fathi 8).

### Needs Fathi
1. Please confirm which commit the API and worker on the server (api.eqence.com) are running. PRs #4, #7, #17, #23,
   #25 (API) and #10, #12, #13 (worker) need a server deploy if they are not there yet. The agent does not deploy to
   the server.
2. Vercel does not build agent pushes to main. Redeploy main (now 65507ff) in the Vercel dashboard, or check the
   project's Git settings so commits from the agent build. Until then PRs #2, #6, #9, #14, #15, #16, #18, #20, #21,
   #22, #24, #26 and #27 are not live.
3. GitHub repo homepage field points at https://eqence-enterprise.vercel.app (DEPLOYMENT_NOT_FOUND). Consider
   https://www.eqence.com.
4. Supabase organization unpaid: recorded as blocked; no action taken.
5. Before the API deploy: confirm the production WEB_ORIGINS lists every site origin the app is used from, since PR #4
   refuses writes from any other origin.
6. Optional: in GitHub branch protection for main, require the "CI / check" status before merging.
7. Decide the connected store limit. Plans advertise 1/3/5/10 connected sources (Enterprise unlimited) but the API
   lets any workspace connect any number of Judge.me stores. Options: (a) enforce the limit on POST
   /api/v1/connections/judgeme (what should a workspace with no plan get: 0 or 1?), or (b) drop the number from the
   pricing cards, FAQ and assistant. Plan and subscription logic, so the agent waits for your answer. (Still open.)
8. feat/outreach-unsubscribe (your commit 24f85e1, Oct 13): one click unsubscribe for outreach email. Needs migration
   0005 in production and OUTREACH_SECRET, and is behind main by 60+ commits. Say if you want it rebased into a PR.
9. Review the limits now listed in the README "Request limits" table (PRs #17, #23, #25 and the chat and demo caps)
   and say if any should differ.
10. Billing page (client/src/pages/app/Billing.tsx): if the plans or usage request fails, the page stays on
   "Loading..." with no message; it also says "AI-drafted". Both fixes are display only, but the page is checkout, so
   the agent will open a PR and leave it unmerged unless you say it may merge. It is the only app page left with
   this problem.

### Next steps for the next run
1. Check Vercel for a build of 65507ff or later; if live, verify the public pages, the skip link and <main> in the
   live HTML, /app loading its chunk, the plan cards, and the load errors on Inbox, Sequences and admin pages.
   Revert at once if anything breaks.
2. If Fathi answered Needs Fathi 7 or 10, act on it (10: open the Billing PR; merge only with his go).
3. Accessibility inside the signed in app: run axe on the app shell and its pages with the API mocked (Inbox,
   Connections, Brand voice, Customers, Leads, Sequences, Account, admin pages); check the sidebar has a nav label,
   icon buttons have names, dialogs trap focus, and tables have headers. Billing: audit only.
4. Consider a CI accessibility check: a small Playwright plus axe script over the prerendered public pages with all
   outside requests blocked, if Chromium can be installed in CI within the time limit.
5. Client unit tests: consider moving the Inbox and Sequences "refresh after action" logic into a small tested helper
   if more pages need it.

## Previous run
Started 2026-11-30 14:36 Muscat (UTC+4), finished 2026-11-30 14:50 Muscat. Status: FINISHED.

### Audited
- main 65cb6f0: pnpm install, lint, type check, build, worker build, API build, 102 unit tests and 93 integration
  tests (local throwaway Postgres 16, outside services stubbed) all clean. No open PRs, no new comments from Fathi.
- Rate limits (previous next step 4): brand voice save makes no AI call (nothing to limit). Password reset and
  confirmation resend already get Better Auth's built in 3 a minute per client address, but nothing per recipient, so
  someone rotating addresses could flood one inbox and spend mail quota (fixed, PR #25). Public chat and demo chat are
  already limited per address and per day.
- Silent catches (previous next step 3): Inbox stuck on "Loading" with an unhandled rejection when its first load
  failed, and its 4 second refresh had no catch; Auto-DM sequences reported a successful save or delete as failed
  when only the reload failed; Account "View as" hid itself silently on a failed load (fixed, PR #26). With this, no
  app page known to the agent still swallows a load failure, except Billing (Needs Fathi 10).
- Tests (previous next step 5): /api/v1/admin/system, /jobs, /jobs/replay, /bans, /sessions and /api-keys are already
  covered by apps/api/test-int/parity.int.test.ts. Nothing to add.

### Fixed and merged (merge commits, code only, CI green on each)
- PR #25 `agent/20261130-auth-mail-cap`: reset and confirmation emails capped at 5 an hour per recipient address
  (AUTH_MAIL_LIMIT in apps/api/src/auth.ts, existing rate_counters table, no schema or env change). Over the cap the
  request still returns success, so it reveals nothing, but no email is sent. New
  apps/api/test-int/authmail.int.test.ts (3 tests, mail provider stubbed, fails without the fix). Merged as d252da1.
  Takes effect at the next API deploy.
- PR #26 `agent/20261130-app-load-errors`: Inbox, reply card actions (Inbox and Comments), Auto-DM sequences and
  View as show load errors with Try again; a failed refresh after an action is no longer reported as a failed action.
  Checked in a browser against the built site with the API mocked. Merged as 52e599a.
- After the merges, main 52e599a: lint, check, build, worker build, API build, 102 unit tests and 96 integration
  tests pass locally; CI green on both PRs.

### Verified live
- Vercel project `eqence` production is still 58bb7ba (created by Fathi). No deployment was created for any agent
  push. www.eqence.com /, /pricing, /faq, /about, /contact, /demo, /blog, /app, robots.txt, sitemap.xml, llms.txt all
  200; api.eqence.com /health ok with db up. Nothing to revert.

### Open pull requests
- None. Branch feat/outreach-unsubscribe has no PR (see Needs Fathi 8).

### Needs Fathi
1. Please confirm which commit the API and worker on the server (api.eqence.com) are running. PRs #4, #7, #17, #23,
   #25 (API) and #10, #12, #13 (worker) need a server deploy if they are not there yet. The agent does not deploy to
   the server.
2. Vercel does not build agent pushes to main. Redeploy main (now 52e599a) in the Vercel dashboard, or check the
   project's Git settings so commits from the agent build. Until then PRs #2, #6, #9, #14, #15, #16, #18, #20, #21,
   #22, #24 and #26 are not live.
3. GitHub repo homepage field points at https://eqence-enterprise.vercel.app (DEPLOYMENT_NOT_FOUND). Consider
   https://www.eqence.com.
4. Supabase organization unpaid: recorded as blocked; no action taken.
5. Before the API deploy: confirm the production WEB_ORIGINS lists every site origin the app is used from, since PR #4
   refuses writes from any other origin.
6. Optional: in GitHub branch protection for main, require the "CI / check" status before merging.
7. Decide the connected store limit. Plans advertise 1/3/5/10 connected sources (Enterprise unlimited) but the API
   lets any workspace connect any number of Judge.me stores. Options: (a) enforce the limit on POST
   /api/v1/connections/judgeme (what should a workspace with no plan get: 0 or 1?), or (b) drop the number from the
   pricing cards, FAQ and assistant. Plan and subscription logic, so the agent waits for your answer. (Still open.)
8. feat/outreach-unsubscribe (your commit 24f85e1, Oct 13): one click unsubscribe for outreach email. Needs migration
   0005 in production and OUTREACH_SECRET, and is behind main by 60+ commits. Say if you want it rebased into a PR.
9. Review the limits in PR #17 (connect 10/hour, sync 3 per 10 minutes, drafts 20/minute), PR #23 (blog AI 10 a
   minute per admin, 150 a day) and PR #25 (5 reset or confirmation emails an hour per address) and say if any should
   differ.
10. Billing page (client/src/pages/app/Billing.tsx): if the plans or usage request fails, the page stays on
   "Loading..." with no message; it also says "AI-drafted". Both fixes are display only, but the page is checkout, so
   the agent will open a PR and leave it unmerged unless you say it may merge. It is now the only app page left with
   this problem.

### Next steps for the next run
1. Check Vercel for a build of 52e599a or later; if live, verify the public pages, /app loading its chunk, the plan
   cards, and the load errors on Inbox, Sequences and admin pages. Revert at once if anything breaks.
2. If Fathi answered Needs Fathi 7 or 10, act on it (10: open the Billing PR; merge only with his go).
3. Accessibility pass on the public pages and the app shell (labels on form inputs, focus order, color contrast of
   the red buttons, alt text), with an automated axe check added to the browser checks if it fits without new
   outbound requests.
4. Client unit tests: the pure helpers in client/src/lib are tested; consider moving the Inbox and Sequences
   "refresh after action" logic into a small tested helper if more pages need it.
5. Review the docs folder and README against current behavior (rate limits from PRs #17, #23, #25; load errors) and
   update anything stale.
