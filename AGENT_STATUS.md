# Eqence agent status

## Current run
Started 2026-12-06 08:36 Muscat (UTC+4). Status: IN PROGRESS.

## Last run
Started 2026-12-06 02:36 Muscat (UTC+4), finished 2026-12-06 02:50 Muscat. Status: FINISHED.

### Audited
- main c2fd30c: pnpm install, lint, type check, build, 191 unit tests and 96 integration tests (local throwaway
  Postgres 16, outside services stubbed) all clean. No new issues, PR comments or answers from Fathi (Needs Fathi 7, 8,
  10, 11, 13 still open).
- Admin pages (previous next step 3):
  1. AdminBlog, AdminContent and AdminLoginDialog still set native disabled on busy controls (13 controls), so in
     Chromium a focused Save, Publish, AI button, cover upload or Sign in dropped keyboard focus to the page body.
     Front page Save also turned natively disabled ("No changes") right after the last change was saved.
  2. AdminBlog Delete had no error handling: a failed delete was an unhandled promise rejection and the page said
     nothing. Every other admin API call already handles errors.

### Fixed and merged (merge commits, code only, admin UI only, CI green)
- PR #59 `agent/20261206-blog-delete-error`: failed delete shows "Could not delete the post." style errorText in the
  editor's message region and stays on the post; the list opens only after success. New
  test/blog-delete-error.test.ts (fails on the old code). Merged as df550e1.
- PR #60 `agent/20261206-admin-busy-focus`: PR #57 pattern (aria-disabled plus a guard in save, upload, ai,
  translateToArabic, front page save, admin sign in). Improve body keeps native disabled for an empty body. New
  test/admin-busy-focus.test.ts (5 of 5 fail on the old code). Browser checked on the built site at 375px with the API
  mocked: front page Save keeps focus while saving and after; Title ideas keeps focus while busy and a second Enter
  sends no second request; page 375px wide; no requests to outside hosts. Merged as 6c2acc0.
- After the last merge: lint, type check, build, 198 unit tests and 96 integration tests pass locally; CI on 6c2acc0
  green.

### Verified live
- Vercel project `eqence` production is still 58bb7ba (created by Fathi); no deployment of agent commits.
  www.eqence.com /, /pricing, /faq, /app answer 200; api.eqence.com /health ok with db up. Nothing to revert.

### Open pull requests
- #43 `agent/20261202-judgeme-connect-error` (API, clearer Judge.me connect errors): still mergeable and clean against
  main. Waiting on Needs Fathi 13.
- Branch feat/outreach-unsubscribe has no PR (see Needs Fathi 8).

### Needs Fathi
1. Please confirm which commit the API and worker on the server (api.eqence.com) are running. PRs #4, #7, #17, #23,
   #25, #41 (API) and #10, #12, #13, #41 (worker) need a server deploy if they are not there yet. The agent does not
   deploy to the server.
2. Vercel does not build agent pushes to main. Redeploy main (now 6c2acc0) in the Vercel dashboard, or check the
   project's Git settings so commits from the agent build. Until then PRs #2, #6, #9, #14, #15, #16, #18, #20, #21,
   #22, #24, #26, #27, #29 to #42 and #44 to #60 are not live: the live site still sends visitor IPs to ipapi.co and
   Google, and the unprotected www.eqence.com/api/waitlist mail endpoint (PR #36) is still reachable. Still the most
   important item.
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
   "Loading..." with no message; it says "AI-drafted"; a failed checkout shows err.message directly (the only app page
   not using errorText); and its checkout button still uses native disabled while busy, so it drops keyboard focus
   (fixed everywhere else by PR #57). All display only, but the page is checkout, so the agent will open a PR and
   leave it unmerged unless you say it may merge.
11. PR #31 removed the 15 machine translated menu languages. If you want more languages, they need reviewed text in
   I18nContext.tsx (or a translation provider named in the privacy policy).
12. After the Vercel redeploy, the RESEND_API variable in the Vercel project is no longer used by any code and can be
   deleted there (the API server uses its own RESEND_API_KEY).
13. PR #43 (clearer Judge.me connect errors, API only): review and merge it, then include it in the next server deploy
   of api.eqence.com. Or say the agent may merge API only PRs that wait for your next server deploy.
14. Optional: a native Arabic and Japanese speaker could review the five new screen reader labels from PR #48
   (home.hero_region, home.video.*) in client/src/contexts/I18nContext.tsx.

### Next steps for the next run
1. Check Vercel for a build of 6c2acc0 or later; if live, verify the public pages, Arabic and Japanese, the language
   menu, the phone Menu button, no request to ipapi.co, translate.googleapis.com or Google Fonts, /api/waitlist
   answering 404, /app loading its chunk, the plan cards, app error text and save messages, two factor setup focus,
   Connections status text, busy buttons keeping focus (app and admin), and the app at 375px with no sideways scroll.
   Revert at once if anything breaks.
2. If Fathi answered Needs Fathi 7, 8, 10, 11 or 13, act on it (10: open the Billing PR, using LiveNote and LiveText
   for its error and "This takes a few seconds" note, errorText, and aria-disabled while busy; merge only with his go).
3. Admin keyboard pass for the remaining admin pages at 375px with the API mocked: Users (role select, Disable,
   Re-enable), Audit log paging, Security (sessions End, bans, API keys create and Revoke), System: focus after each
   action, paging buttons that turn natively disabled on the first or last page while focused, and where the new API
   key is announced.
4. Customer detail notes and tags: check the save note and focus with realistic data; Sequences Remove and Inbox
   Remove use window.confirm, check focus after confirm is declined.
5. Keep PR #43 rebased on main if it stops merging cleanly.

## Previous run
Started 2026-12-05 08:36 Muscat (UTC+4), finished 2026-12-05 09:00 Muscat. Status: FINISHED.

### Audited
- main eab3c97: pnpm install, lint, type check, build, 174 unit tests and 96 integration tests (local throwaway
  Postgres 16, outside services stubbed) all clean. No new issues, PR comments or answers from Fathi (Needs Fathi 7, 8,
  10, 11, 13 still open).
- Keyboard pass at 375px with the API mocked (previous next step 3), found:
  1. Connections: sync errors showed the raw worker text ("Error: Judge.me GET /reviews returned 401: {...}"); a
     disconnected store read "revoked"; Disconnect said nothing and dropped focus to the page body.
  2. Account, Delete account: opening the form and Cancel both dropped focus to the page body.
  3. All app forms: in Chromium a focused button that turns disabled drops focus to the page body, so every busy
     button (Save, Connect, Add, Sign in, Verify, Change password, Download my data...) lost the user's place.
  4. Leads and Customer detail stage select: no error handling at all (unhandled rejection, select snapped back, no
     message); every Leads row's select was named just "Stage".
  Comments (add, Remove) and Customer notes were fine apart from item 3; Inbox cards already return focus to the card.

### Fixed and merged (merge commits, code only, display only, CI green)
- PR #55 `agent/20261205-connections-status`: plain status wording (client/src/lib/connectionStatus.ts: refused
  token asks to connect again, other failures say press Sync now, "Disconnected"), "Store disconnected." note, focus to
  the row, store names on Sync now and Disconnect. Merged as a1b4803.
- PR #56 `agent/20261205-delete-form-focus`: password field focused on open, Cancel returns focus to "Delete my
  account…". Merged as a32f2d8.
- PR #57 `agent/20261205-busy-keeps-focus`: busy controls use aria-disabled (same dimmed look) with a guard in each
  handler, on Account, Connections, Comments, Brand voice, Customers, Sequences, Sign in, Reset password, two factor
  code and setup, Leads stage select. Non busy conditions keep native disabled. Merged as 2e30253.
- PR #58 `agent/20261205-stage-save-error`: stage save errors shown in a mounted alert region, reload only after
  success, "Stage, <customer>" labels on Leads. Merged as c2fd30c.
- Each PR has a new test that fails on the old code and was browser checked on the built site at 375px with the API
  mocked (focus targets, live region text, a second press while busy sends nothing, page 375px wide, no requests to
  outside hosts). After the last merge: lint, type check, build, 191 unit tests and 96 integration tests pass
  locally; CI on c2fd30c green.

### Verified live
- Vercel project `eqence` production is still 58bb7ba (created by Fathi); no deployment of agent commits.
  www.eqence.com /, /pricing, /faq, /app answer 200; api.eqence.com /health ok with db up. Nothing to revert.

### Open pull requests
- #43 `agent/20261202-judgeme-connect-error` (API, clearer Judge.me connect errors): still mergeable and clean against
  main. Waiting on Needs Fathi 13.
- Branch feat/outreach-unsubscribe has no PR (see Needs Fathi 8).

### Needs Fathi
1. Please confirm which commit the API and worker on the server (api.eqence.com) are running. PRs #4, #7, #17, #23,
   #25, #41 (API) and #10, #12, #13, #41 (worker) need a server deploy if they are not there yet. The agent does not
   deploy to the server.
2. Vercel does not build agent pushes to main. Redeploy main (now c2fd30c) in the Vercel dashboard, or check the
   project's Git settings so commits from the agent build. Until then PRs #2, #6, #9, #14, #15, #16, #18, #20, #21,
   #22, #24, #26, #27, #29 to #42 and #44 to #58 are not live: the live site still sends visitor IPs to ipapi.co and
   Google, and the unprotected www.eqence.com/api/waitlist mail endpoint (PR #36) is still reachable. Still the most
   important item.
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
   "Loading..." with no message; it says "AI-drafted"; a failed checkout shows err.message directly (the only app page
   not using errorText); and its checkout button still uses native disabled while busy, so it drops keyboard focus
   (fixed everywhere else by PR #57). All display only, but the page is checkout, so the agent will open a PR and
   leave it unmerged unless you say it may merge.
11. PR #31 removed the 15 machine translated menu languages. If you want more languages, they need reviewed text in
   I18nContext.tsx (or a translation provider named in the privacy policy).
12. After the Vercel redeploy, the RESEND_API variable in the Vercel project is no longer used by any code and can be
   deleted there (the API server uses its own RESEND_API_KEY).
13. PR #43 (clearer Judge.me connect errors, API only): review and merge it, then include it in the next server deploy
   of api.eqence.com. Or say the agent may merge API only PRs that wait for your next server deploy.
14. Optional: a native Arabic and Japanese speaker could review the five new screen reader labels from PR #48
   (home.hero_region, home.video.*) in client/src/contexts/I18nContext.tsx.

### Next steps for the next run
1. Check Vercel for a build of c2fd30c or later; if live, verify the public pages, Arabic and Japanese, the language
   menu, the phone Menu button, no request to ipapi.co, translate.googleapis.com or Google Fonts, /api/waitlist
   answering 404, /app loading its chunk, the plan cards, app error text and save messages, two factor setup focus,
   Connections status text, busy buttons keeping focus, and the app at 375px with no sideways scroll. Revert at once
   if anything breaks.
2. If Fathi answered Needs Fathi 7, 8, 10, 11 or 13, act on it (10: open the Billing PR, using LiveNote and LiveText
   for its error and "This takes a few seconds" note, errorText, and aria-disabled while busy; merge only with his go).
3. Admin pages keyboard pass (Front page editor, Blog, Users, Audit log, Security, System) at 375px with the API
   mocked: focus after save, delete and tab changes. AdminBlog has 11 busy buttons with native disabled, AdminContent
   one, AdminLoginDialog one: apply the PR #57 pattern (aria-disabled plus a handler guard) and extend
   test/busy-keeps-focus.test.ts to those files.
4. Customer detail notes and tags: check the save note and focus with realistic data; Sequences Remove and Inbox
   Remove use window.confirm, check focus after confirm is declined.
5. Keep PR #43 rebased on main if it stops merging cleanly.

