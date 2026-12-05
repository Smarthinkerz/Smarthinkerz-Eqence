# Eqence agent status

## Current run
Started 2026-12-05 08:36 Muscat (UTC+4). Status: IN PROGRESS.

## Last run
Started 2026-12-05 02:36 Muscat (UTC+4), finished 2026-12-05 03:20 Muscat. Status: FINISHED.

### Audited
- main 51c0dee: pnpm install, lint, type check, build, 171 unit tests and 96 integration tests (local throwaway
  Postgres 16, outside services stubbed) all clean. No new issues, PR comments or answers from Fathi (Needs Fathi 7, 8,
  10, 11, 13 still open). Branches fix/site-claims, fix/videos-wait-for-setting and merge/engine are Fathi's October
  branches with unrelated history; nothing new on them.
- Two factor screens (previous next step 4): the Sign in code step already focuses its code field. Two factor setup
  (shown to admins before the admin pages open) lost focus twice: Continue removed the password form and the QR step
  appeared with focus at the top of the document; Turn on two-factor removed the whole card the same way.
  AdminLoginDialog falls back to the password form after a non admin passes the code step; Radix keeps focus inside
  the dialog and the error is in a live region, so it was left as it is.

### Fixed and merged (merge commits, code only, CI green)
- PR #54 `agent/20261205-two-factor-focus`: after Continue focus moves to step 1 ("Open your authenticator app and
  scan this code.", same focus ring as the other script focused headings); after Turn on two-factor focus moves to
  main#main, which stays mounted while the admin page loads. New test/two-factor-focus.test.ts (fails 2 of 3 on the
  old code). Browser checked at 375px on the built site, API mocked: focus on step 1, then on main with the dashboard
  rendered; page 375px wide; no requests to outside hosts. Merged as eab3c97. After the merge: 174 unit tests pass
  locally, CI on eab3c97 green.

### Verified live
- Vercel project `eqence` production is still 58bb7ba (created by Fathi); no deployment of agent commits.
  www.eqence.com /, /pricing, /faq, /app answer 200; api.eqence.com /health ok with db up. Nothing to revert.

### Open pull requests
- #43 `agent/20261202-judgeme-connect-error` (API, clearer Judge.me connect errors): still mergeable and clean against
  main eab3c97. Waiting on Needs Fathi 13.
- Branch feat/outreach-unsubscribe has no PR (see Needs Fathi 8).

### Needs Fathi
1. Please confirm which commit the API and worker on the server (api.eqence.com) are running. PRs #4, #7, #17, #23,
   #25, #41 (API) and #10, #12, #13, #41 (worker) need a server deploy if they are not there yet. The agent does not
   deploy to the server.
2. Vercel does not build agent pushes to main. Redeploy main (now eab3c97) in the Vercel dashboard, or check the
   project's Git settings so commits from the agent build. Until then PRs #2, #6, #9, #14, #15, #16, #18, #20, #21,
   #22, #24, #26, #27, #29 to #42 and #44 to #54 are not live: the live site still sends visitor IPs to ipapi.co and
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
   "Loading..." with no message; it says "AI-drafted"; and a failed checkout shows err.message directly (the only
   app page not using errorText). All display only, but the page is checkout, so the agent will open a PR and leave it
   unmerged unless you say it may merge.
11. PR #31 removed the 15 machine translated menu languages. If you want more languages, they need reviewed text in
   I18nContext.tsx (or a translation provider named in the privacy policy).
12. After the Vercel redeploy, the RESEND_API variable in the Vercel project is no longer used by any code and can be
   deleted there (the API server uses its own RESEND_API_KEY).
13. PR #43 (clearer Judge.me connect errors, API only): review and merge it, then include it in the next server deploy
   of api.eqence.com. Or say the agent may merge API only PRs that wait for your next server deploy.
14. Optional: a native Arabic and Japanese speaker could review the five new screen reader labels from PR #48
   (home.hero_region, home.video.*) in client/src/contexts/I18nContext.tsx.

### Next steps for the next run
1. Check Vercel for a build of eab3c97 or later; if live, verify the public pages, Arabic and Japanese, the language
   menu, the phone Menu button, no request to ipapi.co, translate.googleapis.com or Google Fonts, /api/waitlist
   answering 404, /app loading its chunk, the plan cards, app error text and save messages, Reset password success,
   two factor setup focus, and the app at 375px with no sideways scroll. Revert at once if anything breaks.
2. If Fathi answered Needs Fathi 7, 8, 10, 11 or 13, act on it (10: open the Billing PR, using LiveNote and LiveText
   for its error and "This takes a few seconds" note; merge only with his go).
3. Keyboard pass at 375px with the API mocked: Account (sessions, export, delete dialogs, with realistic session
   data), Connections (connect and remove a store), Comments (add by hand, Remove), Customer detail notes and stage;
   check focus after each action. Mock every request a page makes with a realistic shape (a bare {} makes the error
   screen appear).
4. Admin pages keyboard pass (Front page editor, Blog, Users, Audit log, Security, System) at 375px with the API
   mocked: focus after save, delete and tab changes.
5. Keep PR #43 rebased on main if it stops merging cleanly.

## Previous run
Started 2026-12-04 20:36 Muscat (UTC+4), finished 2026-12-04 20:50 Muscat. Status: FINISHED.

### Audited
- main 70664a1: pnpm install, lint, type check, build, 168 unit tests and 96 integration tests (local throwaway
  Postgres 16, outside services stubbed) all clean. No new issues, PR comments or answers from Fathi (Needs Fathi 7, 8,
  10, 11, 13 still open).
- Sign in and Reset password success states (previous next step 4): Sign in already keeps its notice regions mounted,
  so "Check your email" and the reset link notice are announced. Found instead: Reset password showed "Your password
  is changed" outside any live region and focus fell to the top of the page; on Sign in, switching to Forgot password
  or Create account kept the old error ("Email or password is incorrect") and dropped focus to the page body.

### Fixed and merged (merge commits, code only, CI green)
- PR #53 `agent/20261204-auth-success-notes`: Reset password success now sits in an always mounted status region
  and focus moves to the Sign in link; Sign in form switches clear old messages and focus the new heading (same focus
  ring style as the Sequences headings). New test/auth-success-notes.test.ts. Browser checked at 375px on the built
  site, API mocked: status region empty before submit, message inside it after, focus on Sign in; after a wrong
  password then Forgot your password, the alert is empty and focus is on the heading; page 375px wide. Merged as
  51c0dee. After the merge: 171 unit tests pass locally, 96 integration tests pass, CI green.

### Verified live
- Vercel project `eqence` production is still 58bb7ba (created by Fathi); no deployment of agent commits.
  www.eqence.com /, /pricing, /faq, /app answer 200; api.eqence.com /health ok with db up. Nothing to revert.

### Open pull requests
- #43 `agent/20261202-judgeme-connect-error` (API, clearer Judge.me connect errors): still mergeable and clean against
  main 51c0dee. Waiting on Needs Fathi 13.
- Branch feat/outreach-unsubscribe has no PR (see Needs Fathi 8).

### Needs Fathi
1. Please confirm which commit the API and worker on the server (api.eqence.com) are running. PRs #4, #7, #17, #23,
   #25, #41 (API) and #10, #12, #13, #41 (worker) need a server deploy if they are not there yet. The agent does not
   deploy to the server.
2. Vercel does not build agent pushes to main. Redeploy main (now 51c0dee) in the Vercel dashboard, or check the
   project's Git settings so commits from the agent build. Until then PRs #2, #6, #9, #14, #15, #16, #18, #20, #21,
   #22, #24, #26, #27, #29 to #42 and #44 to #53 are not live: the live site still sends visitor IPs to ipapi.co and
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
   "Loading..." with no message; it says "AI-drafted"; and a failed checkout shows err.message directly (the only
   app page not using errorText). All display only, but the page is checkout, so the agent will open a PR and leave it
   unmerged unless you say it may merge.
11. PR #31 removed the 15 machine translated menu languages. If you want more languages, they need reviewed text in
   I18nContext.tsx (or a translation provider named in the privacy policy).
12. After the Vercel redeploy, the RESEND_API variable in the Vercel project is no longer used by any code and can be
   deleted there (the API server uses its own RESEND_API_KEY).
13. PR #43 (clearer Judge.me connect errors, API only): review and merge it, then include it in the next server deploy
   of api.eqence.com. Or say the agent may merge API only PRs that wait for your next server deploy.
14. Optional: a native Arabic and Japanese speaker could review the five new screen reader labels from PR #48
   (home.hero_region, home.video.*) in client/src/contexts/I18nContext.tsx.

### Next steps for the next run
1. Check Vercel for a build of 51c0dee or later; if live, verify the public pages, Arabic and Japanese, the language
   menu, the phone Menu button, no request to ipapi.co, translate.googleapis.com or Google Fonts, /api/waitlist
   answering 404, /app loading its chunk, the plan cards, app error text and save messages, Reset password success,
   and the app at 375px with no sideways scroll. Revert at once if anything breaks.
2. If Fathi answered Needs Fathi 7, 8, 10, 11 or 13, act on it (10: open the Billing PR, using LiveNote and LiveText
   for its error and "This takes a few seconds" note; merge only with his go).
3. Keyboard pass at 375px with the API mocked: Account (sessions, export, delete dialogs, with realistic session
   data), Connections (connect and remove a store), Comments (add by hand, Remove), Customer detail notes and stage;
   check focus after each action.
4. TwoFactorCode and TwoFactorSetup: check focus and announcements when the code step appears after Sign in and
   after setup succeeds (same pattern as PR #53).
5. Keep PR #43 rebased on main if it stops merging cleanly.

