# Eqence agent status

## Current run
Started 2026-11-30 14:36 Muscat (UTC+4). Status: IN PROGRESS.

## Last run
Started 2026-11-30 08:37 Muscat (UTC+4), finished 2026-11-30 08:52 Muscat. Status: FINISHED.

### Audited
- main 4172909: pnpm install, lint, type check, build, worker build, API build, 98 unit tests and 89 integration
  tests (local throwaway Postgres 16, outside services stubbed) all clean. No open PRs, no comments from Fathi.
  New branches fix/videos-wait-for-setting and merge/engine are already contained in main (nothing to do).
- Public endpoints against site copy (previous next step 3, read only): api.eqence.com /health ok with db up;
  /api/pricing returns the site ladder (29/59/99/199, Enterprise 499 by contact, yearly 10x), which matches the plan
  cards, FAQ, structured data and the "two months free" copy; /api/content 200; /api/blog has one published post.
  No mismatch. But the home and /pricing plan cards were typed by hand, separate from SITE_LADDER (fixed, PR #21).
- Admin blog AI (previous next step 4): POST /api/v1/admin/blog-ai had no limit; each call can write about 3,500
  words (fixed, PR #23).
- Silent catches (previous next step 5): admin Security tab had no catch on its load (counts shown as 0, unhandled
  rejection) and reported a successful action as failed when the reload failed; System tab showed "No failed jobs"
  when jobs failed to load and a failed refresh replaced the replay result; Dashboard error had no retry (fixed,
  PR #22). Not yet done: Account "view as", Inbox and Sequences reloads after actions.
- Copy: "AI-drafted" on the plan cards and in the site assistant's plan facts, "Sign-in failed" in the admin sign in
  dialog, and the app manifest named "Eqence - Online Reputation Management" / "AI-powered reputation management"
  (fixed, PR #24). Billing.tsx still says "AI-drafted" (checkout page, left alone; Needs Fathi 10).

### Fixed and merged (merge commits, code only, CI green on each)
- PR #21 `agent/20261130-home-plans`: plan cards and the /pricing meta description read from SITE_LADDER
  (client/src/lib/plans.ts, 4 unit tests). Prerendered HTML identical apart from asset hashes; checked in a browser.
  Merged as 34c1cda.
- PR #22 `agent/20261130-admin-ops-load-errors`: admin Security, System and Dashboard show load errors with Try again,
  counts hidden until loaded, reload failures no longer overwrite an action's success. Checked in a browser against
  the built site with the API mocked. Merged as f90ec03.
- PR #23 `agent/20261130-blog-ai-limit`: blog AI limited to 10 a minute per admin and 150 a day for all admins,
  checked after validation and before the AI provider (existing rate_counters, no schema change). New
  apps/api/test-int/blogai.int.test.ts (4 tests, provider stubbed). Merged as ff153d6. Takes effect at the next API
  deploy.
- PR #24 `agent/20261130-copy-dashes`: copy fixes above. Merged as 65cb6f0.
- After the merges, main 65cb6f0: lint, check, build, worker build, API build, 102 unit tests and 93 integration
  tests pass locally; CI green on every PR.

### Verified live
- Vercel project `eqence` production is still 58bb7ba (created by Fathi). No deployment was created for any agent
  push. www.eqence.com /, /pricing, /faq, /about, /contact, /demo, /blog, /app, robots.txt, sitemap.xml, llms.txt all
  200 after the merges. Nothing to revert.

### Open pull requests
- None. Branch feat/outreach-unsubscribe has no PR (see Needs Fathi 8).

### Needs Fathi
1. Please confirm which commit the API and worker on the server (api.eqence.com) are running. PRs #4, #7, #17, #23
   (API) and #10, #12, #13 (worker) need a server deploy if they are not there yet. The agent does not deploy to the
   server.
2. Vercel does not build agent pushes to main. Redeploy main (now 65cb6f0) in the Vercel dashboard, or check the
   project's Git settings so commits from the agent build. Until then PRs #2, #6, #9, #14, #15, #16, #18, #20, #21,
   #22 and #24 are not live.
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
9. Review the limits in PR #17 (connect 10/hour, sync 3 per 10 minutes, drafts 20/minute) and PR #23 (blog AI 10 a
   minute per admin, 150 a day) and say if any should differ.
10. Billing page (client/src/pages/app/Billing.tsx): if the plans or usage request fails, the page stays on
   "Loading..." with no message; it also says "AI-drafted". Both fixes are display only, but the page is checkout, so
   the agent will open a PR and leave it unmerged unless you say it may merge.

### Next steps for the next run
1. Check Vercel for a build of 65cb6f0 or later; if live, verify the public pages, /app loading its chunk, the plan
   cards, and the admin load errors. Revert at once if anything breaks.
2. If Fathi answered Needs Fathi 7 or 10, act on it (10: open the Billing PR; merge only with his go).
3. Remaining silent catches: Account "view as" (catch ignored), Inbox and Sequences reloads after actions (same
   "reload failure reported as action failure" pattern fixed in PR #22).
4. Rate limits: check the remaining authenticated AI or mail paths (brand voice preview, password reset and email
   verification resend) for burst limits; add tests.
5. Tests: no test covers the admin Security and System client behavior; consider a small pure helper plus unit tests,
   or an integration test for /api/v1/admin/system and /api/v1/admin/jobs shapes the page depends on.

## Previous run
Started 2026-11-30 02:36 Muscat (UTC+4), finished 2026-11-30 02:51 Muscat. Status: FINISHED.

### Audited
- main afaa70a: pnpm install, lint, type check, build, worker build, API build, 97 unit tests and 88 integration
  tests (local throwaway Postgres 16, outside services stubbed) all clean.
- Client pages with silent first loads (previous next step 3): Comments stuck on "Loading..." with every count at 0
  and unhandled rejections from the 3 second refresh and card actions; Customers list stuck on "Loading..." with "(0)";
  Customer detail said "This customer was not found" for any failure (network, 500); Leads error had no retry;
  Account signed in devices stuck on "Loading..."; Admin Users, Audit log and Blog list stuck on "Loading..."; Admin
  Blog editor stuck on "Loading..." for any failure; Admin Front page text showed every field empty when its load
  failed, as if nothing were saved. Billing has the same pattern (plans and usage) but is the checkout page, so left
  alone (Needs Fathi 10).
- Rate limits (previous next step 4): POST /api/v1/comments already has a per day cap per workspace
  (MAX_MANUAL_PER_DAY in packages/core/src/crm.ts), so nothing needed. Admin blog AI, account delete and session revoke
  are admin only or self only; not changed this run.
- Tests (previous next step 5): Customers PATCH is well covered; linking a returning customer (linkAuthor) had no test
  showing the merchant's own stage, notes, tags and contact details survive a new review or comment.
- Live: www.eqence.com /, /pricing, /faq, /about, /contact, /demo, /blog, /app, robots.txt, sitemap.xml, llms.txt all 200.
  NEW: api.eqence.com answers again: /health returns ok with db up, /api/pricing returns the plan ladder. Which commit
  is deployed there could not be confirmed from outside (sign in is checked before the origin check, so a refused
  request does not reveal whether PR #4 is live).

### Fixed and merged (merge commits, code only, CI green on each)
- PR #18 `agent/20261130-crm-load-errors`: Comments, Leads and Customers show load errors with Try again; counts hidden
  until loaded; customer detail says "not found" only on a 404 (isNotFound in client/src/lib/errors.ts, unit tested);
  a failed reload after adding a comment or saving a customer no longer reports the add or save as failed, and a failed
  save keeps what the merchant typed. Shared client/src/components/LoadError.tsx. Checked in a browser against the
  built site with the API mocked. Merged as 30336ef.
- PR #19 `agent/20261130-crm-author-tests`: test only. Integration test that a returning customer (hand added comment
  with a different case handle, and a later Judge.me sync with a new display name) keeps stage, notes, tags, email and
  phone, keeps first seen, and that the same handle on another platform is a separate customer. Merged as bcc5a4c.
- PR #20 `agent/20261130-admin-load-errors`: Account devices, Admin Users, Audit log, Blog list and editor, and Front
  page text show load errors with Try again (blog editor: "This post was not found" on 404, no retry); Front page
  editor waits for the saved text. Checked in a browser with the API mocked. Merged as 4172909.
- After the merges, main 4172909: lint, check, build, worker build, API build, 98 unit tests and 89 integration tests
  pass locally; CI green on each PR.

### Verified live
- Vercel project `eqence` production is still 58bb7ba (created by Fathi). No deployment was created for any agent
  push. Live pages rechecked after the merges: all 200, unchanged. Nothing to revert.

### Open pull requests
- None. Branch feat/outreach-unsubscribe has no PR (see Needs Fathi 8).

### Needs Fathi
1. api.eqence.com is answering again (database up). Please confirm which commit the API and worker on the server are
   running. PRs #4, #7, #17 (API) and #10, #12, #13 (worker) need a server deploy if they are not there yet. The agent
   does not deploy to the server.
2. Vercel does not build agent pushes to main. Redeploy main (now 4172909) in the Vercel dashboard, or check the
   project's Git settings so commits from the agent build. Until then PRs #2, #6, #9, #14, #15, #16, #18 and #20 are
   not live.
3. GitHub repo homepage field points at https://eqence-enterprise.vercel.app (DEPLOYMENT_NOT_FOUND). Consider
   https://www.eqence.com.
4. Supabase organization unpaid: recorded as blocked; no action taken.
5. Before the API deploy: confirm the production WEB_ORIGINS lists every site origin the app is used from, since PR #4
   refuses writes from any other origin.
6. Optional: in GitHub branch protection for main, require the "CI / check" status before merging.
7. Decide the connected store limit. Plans advertise 1/3/5/10 connected sources (Enterprise unlimited) but the API
   lets any workspace connect any number of Judge.me stores. Options: (a) enforce the limit on POST
   /api/v1/connections/judgeme (what should a workspace with no plan get: 0 or 1?), or (b) drop the number from the
   pricing FAQ and assistant. This is plan and subscription logic, so the agent waits for your answer. (Still open.)
8. feat/outreach-unsubscribe (your commit 24f85e1, Oct 13): one click unsubscribe for outreach email. Needs migration
   0005 in production and OUTREACH_SECRET, and is 49 commits behind main. Say if you want it rebased into a PR.
9. Review the limits in PR #17 (connect 10/hour, sync 3 per 10 minutes, drafts 20/minute) and say if any should
   differ for larger plans.
10. Billing page (client/src/pages/app/Billing.tsx): if the plans or usage request fails, the page stays on
   "Loading..." with no message. The fix is display only (same LoadError pattern), but the page is checkout, so the
   agent will open it as a PR and leave it unmerged unless you say it may merge.

### Next steps for the next run
1. Check Vercel for a build of 4172909 or later; if live, verify the public pages, /app loading its chunk, and the new
   load errors. Revert at once if anything breaks.
2. If Fathi answered Needs Fathi 7 or 10, act on it (10: open the Billing load error PR; merge only with his go).
3. Now that api.eqence.com answers, check the public endpoints the site uses without sign in (/api/pricing,
   /api/content, /api/blog, the site assistant) against the site copy, read only; record any mismatch.
4. Rate limits: look at admin blog AI (cost per call) and decide whether a burst limit is needed; add tests.
5. Remaining silent catches: AdminDashboard overview, AdminOps security and system tabs (single combined error),
   Account view as (catch ignored), Inbox and Sequences reloads after actions.

