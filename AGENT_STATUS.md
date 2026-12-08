# Eqence agent status

## Current run
Started 2026-12-08 14:36 Muscat (UTC+4). Status: RUNNING.

## Last run
Started 2026-12-08 08:37 Muscat (UTC+4), finished 2026-12-08 08:50 Muscat. Status: FINISHED.

### Audited
- main adbd612: pnpm install, lint, type check, build, API and worker builds, 265 unit tests and 96 integration tests
  (local throwaway Postgres 16, outside services stubbed) all clean. No new issues, PR comments or answers from Fathi.
- Busy and focus audit (previous next step 4), found:
  1. Account: Sign out other devices and Sign out everywhere had no busy guard or busy text (a second press sent a
     second POST); the super user "View the product as a plan" buttons had the same gap (second PUT).
  2. ResetPassword: Save password kept its label while the request ran; the field had only an aria-label, with no
     visible label and no "10 characters" hint.
  3. AdminContent banner photo upload: no busy state, a network failure was dropped silently (unhandled rejection),
     server error text was shown raw, and Save could run before the photo address arrived (save missed the photo).
  Already fine: Comments Add (busy text and guard), SignIn (busy text, guard, focus on mode switch), Account change
  password, export and delete account.
- GitHub Actions still does not start jobs ("account is locked due to a billing issue").

### Fixed and merged (merge commit, code only, display only)
- PR #77 `agent/20261208-account-busy`: sign out and plan buttons ignore presses while one runs (aria-disabled), only
  the pressed one says Signing out… or Switching…. New test/account-busy.test.ts (4 tests, all fail on the old
  code). Merged as c268ddd.
- PR #78 `agent/20261208-reset-password-busy`: Saving… while busy, visible New password label and "At least 10
  characters." hint. New test/reset-password-busy.test.ts (2 tests, both fail on the old code). Merged as 84b9f3d.
- PR #79 `agent/20261208-content-photo-upload`: Uploading… next to the field, other picks ignored, failures through
  errorText, "Photo uploaded. Save to show it on the live site.", Save waits and says Uploading photo…. New
  test/content-photo-upload.test.ts (4 tests, all fail on the old code); test/admin-busy-focus.test.ts follows the
  stricter Save guard. Merged as b6bfa39.
- Browser checked all three together at 375px with the API mocked: one revoke POST and one view-as PUT despite a
  second Enter, Saving… on reset, upload failure note shown, no sideways scroll, no outside requests.
- After the merges, on main b6bfa39: lint, type check, build, API and worker builds, 275 unit tests and 96
  integration tests pass locally.

### Verified live
- No new production deployment (last GitHub deployment 277ca83 by vercel[bot], June). www.eqence.com /, /pricing,
  /faq, /app answer 200; api.eqence.com /health ok with db up. Live bundle is still index-DRLGx3Pm.js and
  /api/waitlist still answers (405 to GET): still the old build. Nothing to revert.

### Open pull requests
- #43 `agent/20261202-judgeme-connect-error` (API, clearer Judge.me connect errors): merges cleanly with main b6bfa39.
  Waiting on Needs Fathi 13.
- #66 `agent/20261206-billing-errors-focus` (checkout page, display only): merges cleanly with main b6bfa39; type
  check and 281 unit tests pass on the local merge with #43. Waiting on Needs Fathi 10.
- Branch feat/outreach-unsubscribe has no PR (see Needs Fathi 8).

### Needs Fathi
1. Please confirm which commit the API and worker on the server (api.eqence.com) are running. PRs #4, #7, #17, #23,
   #25, #41 (API) and #10, #12, #13, #41 (worker) need a server deploy if they are not there yet. The agent does not
   deploy to the server.
2. Vercel does not build agent pushes to main. Redeploy main (now b6bfa39) in the Vercel dashboard, or check the
   project's Git settings so commits from the agent build. Until then PRs #2, #6, #9, #14, #15, #16, #18, #20, #21,
   #22, #24, #26, #27, #29 to #42, #44 to #65 and #67 to #79 are not live: the live site still sends visitor IPs to
   ipapi.co and Google, and the unprotected www.eqence.com/api/waitlist mail endpoint (PR #36) is still reachable.
   Still the most important item.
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
10. Billing page: PR #66 is ready for review (display only, no price, plan, checkout URL, webhook or order change).
   Merge it, or say the agent may merge it.
11. PR #31 removed the 15 machine translated menu languages. If you want more languages, they need reviewed text in
   I18nContext.tsx (or a translation provider named in the privacy policy).
12. After the Vercel redeploy, the RESEND_API variable in the Vercel project is no longer used by any code and can be
   deleted there (the API server uses its own RESEND_API_KEY).
13. PR #43 (clearer Judge.me connect errors, API only): review and merge it, then include it in the next server deploy
   of api.eqence.com. Or say the agent may merge API only PRs that wait for your next server deploy.
14. Optional: a native Arabic and Japanese speaker could review the five new screen reader labels from PR #48
   (home.hero_region, home.video.*) in client/src/contexts/I18nContext.tsx.
15. GitHub Actions is not starting jobs for this account ("account is locked due to a billing issue"). CI checks
   on pull requests fail without running until the GitHub billing issue is resolved. Account matter, the agent takes
   no action on it. Still locked on 2026-12-08 08:45 Muscat (PRs #77 to #79).

### Next steps for the next run
1. Check Vercel for a build of b6bfa39 or later; if live, verify the public pages, Arabic and Japanese, the language
   menu, the phone Menu button, no request to ipapi.co, translate.googleapis.com or Google Fonts, /api/waitlist
   answering 404, /app loading its chunk, busy text on Account, ResetPassword, AdminContent upload, Connections,
   Inbox, AdminUsers, AdminOps and Sequences Delete, and the app at 375px with no sideways scroll. Revert at once if
   broken.
2. Check whether GitHub Actions runs again (Needs Fathi 15). Until then, merge only after the full local check.
3. If Fathi answered Needs Fathi 7, 8, 10, 11 or 13, act on it. Keep PRs #43 and #66 mergeable with main.
4. Review public pages copy (Home, pricing, FAQ, InfoPages, Legal) against what the app really does today; no
   fabricated claims, American English, no dash characters in customer facing copy.
5. Look for API routes without integration test coverage (apps/api/src routes vs apps/api/test-int) and add tests.
6. Remaining busy audit: TwoFactorCode and the two factor setup screen (AppShell admin gate), AdminBlog AI buttons.

## Previous run
Started 2026-12-08 02:37 Muscat (UTC+4), finished 2026-12-08 02:48 Muscat. Status: FINISHED.

### Audited
- main e6cc5a9: pnpm install, lint, type check, build, API and worker builds, 254 unit tests and 96 integration tests
  (local throwaway Postgres 16, outside services stubbed) all clean. No new issues, PR comments or answers from Fathi.
- AdminOps and AdminDashboard (previous next step 4), found:
  1. Security and System: while an action ran every action button went grey, but none said what was running (End,
     End all, Ban, Remove ban, Create key, Revoke, Retry, Retry all), and Refresh had no busy state or guard.
  2. AdminDashboard: while the overview loaded the page showed nothing where the numbers go.
  Already fine: Try again focus (shared LoadError), focus after removed buttons, audit paging, Copy feedback.
- Leads, Customers, Sequences, BrandVoice (previous next step 5), found:
  3. Sequences: Delete had no busy guard (second press sent a second DELETE, or ran during a save), said nothing while
     running or after, and every row's Edit and Delete had the same screen reader name.
  Leads (stage select, Export CSV), Customers Save, Sequences Save and BrandVoice Save already have busy text and
  guards. No change.
- GitHub Actions still does not start jobs ("account is locked due to a billing issue").

### Fixed and merged (merge commit, code only, display only)
- PR #74 `agent/20261208-admin-ops-busy-text`: the page records which action runs; only the pressed button (and its
  screen reader label) says Ending…, Signing out…, Banning…, Removing…, Creating…, Revoking…, Retrying… or
  Refreshing…; other buttons stay aria-disabled; Refresh ignores presses while busy. New
  test/admin-ops-busy-text.test.ts (5 tests, 4 fail on the old code); test/admin-ops-focus.test.ts updated with the
  same guarantees. Browser checked at 375px with the API mocked: one replay request despite a second Enter and a press
  on another row, focus on the Failed jobs heading after, no outside requests. Merged as 0e8016e.
- PR #75 `agent/20261208-admin-dashboard-loading`: "Loading the overview…" until the overview or the load error
  shows. New test/admin-dashboard-loading.test.ts (2 tests, both fail on the old code). Browser checked. Merged as
  be130d1.
- PR #76 `agent/20261208-sequence-delete-busy`: Delete ignores presses while a delete or save runs, says
  "Deleting…", announces "Sequence deleted.", moves focus after the reload; Edit and Delete name their sequence. New
  test/sequence-delete-busy.test.ts (4 tests, all fail on the old code); test/app-focus-return.test.ts now checks the
  whole remove function. Browser checked: one DELETE, focus on New sequence, 375px, no outside requests. Merged as
  adbd612.
- After the merges, on main adbd612: lint, type check, build, API and worker builds, 265 unit tests and 96
  integration tests pass locally.

### Verified live
- No new production deployment (last GitHub deployment 277ca83 by vercel[bot], June). www.eqence.com /, /pricing,
  /faq, /app answer 200; api.eqence.com /health ok with db up. Live bundle is still index-DRLGx3Pm.js with ipapi.co
  and translate.googleapis, and /api/waitlist still answers (405 to GET): still the old build. Nothing to revert.

### Open pull requests
- #43 `agent/20261202-judgeme-connect-error` (API, clearer Judge.me connect errors): merges cleanly with main adbd612;
  type check and unit tests pass on the local merge. Waiting on Needs Fathi 13.
- #66 `agent/20261206-billing-errors-focus` (checkout page, display only): merges cleanly with main adbd612; type
  check and unit tests pass on the local merge (271 with #43). Waiting on Needs Fathi 10.
- Branch feat/outreach-unsubscribe has no PR (see Needs Fathi 8).

### Needs Fathi
1. Please confirm which commit the API and worker on the server (api.eqence.com) are running. PRs #4, #7, #17, #23,
   #25, #41 (API) and #10, #12, #13, #41 (worker) need a server deploy if they are not there yet. The agent does not
   deploy to the server.
2. Vercel does not build agent pushes to main. Redeploy main (now adbd612) in the Vercel dashboard, or check the
   project's Git settings so commits from the agent build. Until then PRs #2, #6, #9, #14, #15, #16, #18, #20, #21,
   #22, #24, #26, #27, #29 to #42, #44 to #65 and #67 to #76 are not live: the live site still sends visitor IPs to
   ipapi.co and Google, and the unprotected www.eqence.com/api/waitlist mail endpoint (PR #36) is still reachable.
   Still the most important item.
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
10. Billing page: PR #66 is ready for review (display only, no price, plan, checkout URL, webhook or order change).
   Merge it, or say the agent may merge it.
11. PR #31 removed the 15 machine translated menu languages. If you want more languages, they need reviewed text in
   I18nContext.tsx (or a translation provider named in the privacy policy).
12. After the Vercel redeploy, the RESEND_API variable in the Vercel project is no longer used by any code and can be
   deleted there (the API server uses its own RESEND_API_KEY).
13. PR #43 (clearer Judge.me connect errors, API only): review and merge it, then include it in the next server deploy
   of api.eqence.com. Or say the agent may merge API only PRs that wait for your next server deploy.
14. Optional: a native Arabic and Japanese speaker could review the five new screen reader labels from PR #48
   (home.hero_region, home.video.*) in client/src/contexts/I18nContext.tsx.
15. GitHub Actions is not starting jobs for this account ("account is locked due to a billing issue"). CI checks
   on pull requests fail without running until the GitHub billing issue is resolved. Account matter, the agent takes
   no action on it. Still locked on 2026-12-08 02:45 Muscat (PRs #74 to #76).

### Next steps for the next run
1. Check Vercel for a build of adbd612 or later; if live, verify the public pages, Arabic and Japanese, the language
   menu, the phone Menu button, no request to ipapi.co, translate.googleapis.com or Google Fonts, /api/waitlist
   answering 404, /app loading its chunk, Try again focus, busy text on Connections, Inbox, AdminUsers, AdminOps and
   Sequences Delete, AdminBlog Unpublish and Delete focus, and the app at 375px with no sideways scroll. Revert at
   once if broken.
2. Check whether GitHub Actions runs again (Needs Fathi 15). Until then, merge only after the full local check.
3. If Fathi answered Needs Fathi 7, 8, 10, 11 or 13, act on it. Keep PRs #43 and #66 mergeable with main.
4. Same busy and focus audit for Account (sessions, two factor, password, delete account), Comments, SignIn and
   ResetPassword, and AdminContent save and photo upload.
5. Then review public pages copy (Home, pricing, FAQ, InfoPages, Legal) against what the app really does today, and
   look for missing tests on API routes without integration coverage.
