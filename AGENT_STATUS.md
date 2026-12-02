# Eqence agent status

## Current run
Started 2026-12-02 08:36 Muscat (UTC+4). Status: IN PROGRESS.

## Last run
Started 2026-12-02 02:36 Muscat (UTC+4), finished 2026-12-02 02:50 Muscat. Status: FINISHED.

### Audited
- main 61aab23: pnpm install, lint, type check, build, worker build, API build, 131 unit tests and 96 integration
  tests (local throwaway Postgres 16, outside services stubbed) all clean. No open PRs, no new issues or comments
  from Fathi (Needs Fathi 7, 8, 10, 11 still unanswered).
- Docs and public copy (previous next step 5): README, docs/intended-schema.md and every FAQ answer checked against
  the code. The six hour store resync (apps/worker/src/maintenance.ts), the negative review email at a score of
  minus 0.4 or lower (packages/core/src/pipeline.ts), banned phrase refusal (packages/ai/src/index.ts) and token
  deletion on disconnect (apps/api/src/routes.ts, account.ts) all exist as described. Nothing advertised is missing.
- Server side unused exports (previous next step 4): most "unused" exports are used inside their own file (harmless).
  Never used anywhere: the connector registry in packages/connectors/src/index.ts (registerConnector, getConnector,
  listConnectors; nothing registers a connector, so getConnector would always throw), the ContentLang type in
  packages/core/src/cms.ts and MANUAL_CHANNELS in packages/core/src/crm.ts. Dead code only, no behavior; left for a
  later cleanup PR.
- Labels in the signed in app (previous next step 3, first part): 13 fields were named only by their placeholder
  (Customers, Admin Users and audit log search boxes, sequence message text, 9 admin blog fields), and the sequence
  editor had several identical "Remove" buttons (fixed, PR #39). No icon only buttons without a name.

### Fixed and merged (merge commits, code only, CI green on each)
- PR #39 `agent/20261202-field-labels`: aria-label on each of the 13 fields; MarkdownEditor gains an ariaLabel prop;
  sequence Remove buttons read "Remove message N". New test/form-labels.test.ts (every input, textarea and select
  under client/src has a label; every MarkdownEditor is named by its caller; fails on the old code). Browser checked
  on the built app with the API mocked: names found, Remove works, no outside requests. Merged as bdff9af.
- After the merge, main bdff9af: lint, check, build, 135 unit tests and 96 integration tests pass locally; CI on main
  green.

### Verified live
- Vercel project `eqence` production is still 58bb7ba (created by Fathi); no deployment since. www.eqence.com /,
  /pricing, /faq, /app answer 200; api.eqence.com /health ok with db up. /api/waitlist still answers 405 (the old
  function is live until main is deployed). Nothing to revert.

### Open pull requests
- None. Branch feat/outreach-unsubscribe has no PR (see Needs Fathi 8).

### Needs Fathi
1. Please confirm which commit the API and worker on the server (api.eqence.com) are running. PRs #4, #7, #17, #23,
   #25 (API) and #10, #12, #13 (worker) need a server deploy if they are not there yet. The agent does not deploy to
   the server.
2. Vercel does not build agent pushes to main. Redeploy main (now bdff9af) in the Vercel dashboard, or check the
   project's Git settings so commits from the agent build. Until then PRs #2, #6, #9, #14, #15, #16, #18, #20, #21,
   #22, #24, #26, #27, #29 to #39 are not live: the live site still sends visitor IPs to ipapi.co and Google, and the
   unprotected www.eqence.com/api/waitlist mail endpoint (PR #36) is still reachable. Still the most important item.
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
9. Review the limits listed in the README "Request limits" table and say if any should differ.
10. Billing page (client/src/pages/app/Billing.tsx): if the plans or usage request fails, the page stays on
   "Loading..." with no message; it also says "AI-drafted". Both fixes are display only, but the page is checkout, so
   the agent will open a PR and leave it unmerged unless you say it may merge.
11. PR #31 removed the 15 machine translated menu languages. If you want more languages, they need reviewed text in
   I18nContext.tsx (or a translation provider named in the privacy policy).
12. After the Vercel redeploy, the RESEND_API variable in the Vercel project is no longer used by any code and can be
   deleted there (the API server uses its own RESEND_API_KEY).

### Next steps for the next run
1. Check Vercel for a build of bdff9af or later; if live, verify the public pages, Arabic and Japanese, the three item
   language menu, no request to ipapi.co, translate.googleapis.com or Google Fonts, /api/waitlist answering 404, the
   assistant returning focus on close, /app loading its chunk, and the plan cards. Revert at once if anything breaks.
2. If Fathi answered Needs Fathi 7, 8, 10 or 11, act on it (10: open the Billing PR; merge only with his go).
3. Keyboard pass in the signed in app, second part (Playwright plus a pinned axe-core in a scratch folder, API
   mocked): inbox approve, edit and reject flow, connections form, brand voice form; visible focus on every control,
   status messages announced (role="status" or aria-live) after save, approve and connect.
4. Remove the dead connector registry and the two unused constants found this run, in one small cleanup PR (API and
   worker bundles only; no behavior change, but it rides the next server deploy).
5. Check the API error messages the app shows (errorText in client/src/lib) for raw server text or stack traces
   reaching the screen.

## Previous run
Started 2026-12-01 20:36 Muscat (UTC+4), finished 2026-12-01 20:50 Muscat. Status: FINISHED.

### Audited
- main 5ea3bfa: pnpm install, lint, type check, build, worker build, API build, 135 unit tests and 96 integration
  tests (local throwaway Postgres 16, outside services stubbed) all clean. No open PRs, no new comments or issues
  from Fathi (Needs Fathi 7, 10, 11 still unanswered).
- Server side routes (previous next step 4): the API server has no /api/waitlist route. The only waitlist endpoint
  was a Vercel function, api/waitlist.ts, live at www.eqence.com/api/waitlist (GET answers 405): public, no sign in,
  no origin check, no rate limit, and every valid POST emails the team inbox through Resend. Nothing calls it on main
  or on the live build 58bb7ba (fixed, PR #36). API routes the client never calls: GET /api/v1/comments/meta (static
  platform list) and GET /api/v1/admin/users/:id/audit (admin only, covered by an integration test); both harmless,
  listed only. /api/v1/ping (API key check) and /api/hub/webhook (Hub, payments) are for outside callers.
- Unused code and dependencies (previous next step 5): eight root dependencies (@hookform/resolvers, axios, express,
  framer-motion, nanoid, streamdown, tailwindcss-animate, zod) and @types/express were imported nowhere (fixed,
  PR #37). Worker package.json lists @eqence/ai, connectors and vault without importing them directly (it reaches them
  through @eqence/core); harmless, left as is. The root "start" script points at a dist/index.js that is never built
  (template leftover, unused by Vercel); left as is.
- Keyboard pass (previous next step 3): confirm prompts use the browser's own dialog; Admin Login (Radix) keeps focus
  inside, closes on Escape and returns focus to its trigger; two factor setup is inline, not a dialog. The front page
  assistant dropped focus to the page body when closed (fixed, PR #38).

### Fixed and merged (merge commits, code only, CI green on each)
- PR #36 `agent/20261201-remove-waitlist-function`: removed api/waitlist.ts, its tests and README row. New
  test/no-vercel-functions.test.ts keeps api/ empty unless a function is allow listed (fails with the old file).
  Merged as 46f7744.
- PR #37 `agent/20261201-unused-deps`: removed the nine unused dependencies (about 2,900 lockfile lines, no version
  changes). New test/root-deps-used.test.ts (fails on the old package.json). Built site checked in a browser.
  Merged as 7359a0f.
- PR #38 `agent/20261201-chat-focus-return`: closing the assistant (Escape or close button) returns focus to the
  "Ask about Eqence" button. New client/src/components/siteChat.test.ts (fails without the fix). Browser checked in
  en-US and ar-OM (before the fix: focus on the page body). Merged as 61aab23.
- After the merges, main 61aab23: install, lint, check, build, API and worker builds, 131 unit tests and 96
  integration tests pass.

### Verified live
- Vercel project `eqence` production is still 58bb7ba (created by Fathi); no deployment since. www.eqence.com /,
  /pricing, /faq, /app load with status 200 in a real browser; api.eqence.com /health ok with db up. Nothing to
  revert. www.eqence.com/api/waitlist is still live until main is deployed (see Needs Fathi 2).

### Open pull requests
- None. Branch feat/outreach-unsubscribe has no PR (see Needs Fathi 8).

### Needs Fathi
1. Please confirm which commit the API and worker on the server (api.eqence.com) are running. PRs #4, #7, #17, #23,
   #25 (API) and #10, #12, #13 (worker) need a server deploy if they are not there yet. The agent does not deploy to
   the server.
2. Vercel does not build agent pushes to main. Redeploy main (now 61aab23) in the Vercel dashboard, or check the
   project's Git settings so commits from the agent build. Until then PRs #2, #6, #9, #14, #15, #16, #18, #20, #21,
   #22, #24, #26, #27, #29 to #38 are not live: the live site still sends visitor IPs to ipapi.co and Google, and the
   unprotected www.eqence.com/api/waitlist mail endpoint (PR #36) is still reachable. This is now the most important
   item.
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
9. Review the limits listed in the README "Request limits" table and say if any should differ.
10. Billing page (client/src/pages/app/Billing.tsx): if the plans or usage request fails, the page stays on
   "Loading..." with no message; it also says "AI-drafted". Both fixes are display only, but the page is checkout, so
   the agent will open a PR and leave it unmerged unless you say it may merge.
11. PR #31 removed the 15 machine translated menu languages. If you want more languages, they need reviewed text in
   I18nContext.tsx (or a translation provider named in the privacy policy).
12. Resolved: the waitlist endpoint was a Vercel function, not an API server route; removed in PR #36 (no server
   deploy needed). After the Vercel redeploy, the RESEND_API variable in the Vercel project is no longer used by any
   code and can be deleted there (the API server uses its own RESEND_API_KEY).

### Next steps for the next run
1. Check Vercel for a build of 61aab23 or later; if live, verify the public pages, Arabic and Japanese, the three item
   language menu, no request to ipapi.co, translate.googleapis.com or Google Fonts, /api/waitlist answering 404, the
   assistant returning focus on close, /app loading its chunk, and the plan cards. Revert at once if anything breaks.
2. If Fathi answered Needs Fathi 7, 10, 11 or 8, act on it (10: open the Billing PR; merge only with his go).
3. Keyboard pass inside the signed in app with the API mocked (Playwright plus a pinned axe-core in a scratch folder):
   inbox approve and reject buttons, connections form, brand voice form, sequences editor; visible focus and labels.
4. Server side unused exports: check apps/api, apps/worker and packages/* for exported functions nothing imports
   (by hand; running unpinned registry tools was refused this run).
5. Read docs/ against the code once more for anything advertised that does not work.

