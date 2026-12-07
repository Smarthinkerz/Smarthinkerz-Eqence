# Eqence agent status

## Current run
Started 2026-12-07 20:37 Muscat (UTC+4). Status: IN PROGRESS.

## Last run
Started 2026-12-07 14:36 Muscat (UTC+4), finished 2026-12-07 14:44 Muscat. Status: FINISHED.

### Audited
- main d78a242: pnpm install, lint, type check, build, API and worker builds, 238 unit tests and 96 integration tests
  (local throwaway Postgres 16, outside services stubbed) all clean. No new issues, PR comments or answers from Fathi.
- Inbox and Comments (previous next step 4): every reply card button (Draft a reply, Approve and post, Discard,
  Remove) and the Comments Add button already ignore a second press while busy and keep focus on the card or button.
  No change.
- Admin pages (previous next step 5), found:
  1. AdminBlog: pressing Unpublish turned the post into a draft and removed the Unpublish button; focus fell to the
     page body.
  2. AdminBlog: Delete had no busy guard and could start while a save, upload or AI request was still running.
  3. AdminUsers: Make admin/Make user and Disable/Re-enable keep focus (React reuses the button) and confirm() stops a
     quick double press. AdminContent and AdminBlog list already use LoadError and busy guards. No change.
- GitHub Actions still does not start jobs ("account is locked due to a billing issue").

### Fixed and merged (merge commit, code only, display only)
- PR #70 `agent/20261207-blog-unpublish-focus`: after a successful save re-renders the buttons, lost focus moves to
  Publish (page load never moves focus); Delete ignores presses while busy, is aria-disabled, shows "Deleting…"; the
  AI panel no longer says "Working…" during a delete. New test/blog-unpublish-focus.test.ts (4 tests, 3 fail on the
  old code); test/blog-delete-error.test.ts allows the busy reset. Browser checked on the built site at 375px with the
  API mocked: focus on Publish with "Saved as draft." announced, Delete during a save sends nothing, one DELETE then
  the post list, page 375px wide, no outside requests. Merged as 5b9dd60.
- After the merge, on main 5b9dd60: lint, type check, build, API and worker builds, 242 unit tests and 96
  integration tests pass locally.

### Verified live
- No new production deployment on GitHub (last one 277ca83 by vercel[bot], June). www.eqence.com /, /pricing, /faq,
  /app answer 200; api.eqence.com /health ok with db up. The live bundle still contains ipapi.co and
  translate.googleapis, so it is still the old build. Nothing to revert.

### Open pull requests
- #43 `agent/20261202-judgeme-connect-error` (API, clearer Judge.me connect errors): mergeable and clean against
  main 5b9dd60. Waiting on Needs Fathi 13.
- #66 `agent/20261206-billing-errors-focus` (checkout page, display only): merges cleanly with main 5b9dd60. Waiting
  on Needs Fathi 10.
- Branch feat/outreach-unsubscribe has no PR (see Needs Fathi 8).

### Needs Fathi
1. Please confirm which commit the API and worker on the server (api.eqence.com) are running. PRs #4, #7, #17, #23,
   #25, #41 (API) and #10, #12, #13, #41 (worker) need a server deploy if they are not there yet. The agent does not
   deploy to the server.
2. Vercel does not build agent pushes to main. Redeploy main (now 5b9dd60) in the Vercel dashboard, or check the
   project's Git settings so commits from the agent build. Until then PRs #2, #6, #9, #14, #15, #16, #18, #20, #21,
   #22, #24, #26, #27, #29 to #42 and #44 to #65 and #67 to #70 are not live: the live site still sends visitor IPs to ipapi.co and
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
   no action on it. Still locked on 2026-12-07 15:00 Muscat (PRs #67 to #70).

### Next steps for the next run
1. Check Vercel for a build of 5b9dd60 or later; if live, verify the public pages, Arabic and Japanese, the language
   menu, the phone Menu button, no request to ipapi.co, translate.googleapis.com or Google Fonts, /api/waitlist
   answering 404, /app loading its chunk, Try again focus, Connections busy buttons, AdminBlog Unpublish focus, and
   the app at 375px with no sideways scroll. Revert at once if broken.
2. Check whether GitHub Actions runs again (Needs Fathi 15). Until then, merge only after the full local check.
3. If Fathi answered Needs Fathi 7, 8, 10, 11 or 13, act on it. Keep PRs #43 and #66 mergeable with main.
4. Screen reader feedback while busy: Inbox "Approve and post" and "Discard" keep their label during the request
   (no "Posting…" or "Discarding…"); AdminUsers role and disable buttons say nothing until done. Add busy text.
5. After a blog post is deleted, the post list opens with focus on the page body; consider announcing "Post
   deleted." and focusing the list heading. Then audit AdminOps and AdminDashboard the same way.

## Previous run
Started 2026-12-07 08:37 Muscat (UTC+4), finished 2026-12-07 08:50 Muscat. Status: FINISHED.

### Audited
- main ac42693: pnpm install, lint, type check, build, API and worker builds, 232 unit tests and 96 integration tests
  (local throwaway Postgres 16, outside services stubbed) all clean. No new issues, PR comments or answers from Fathi.
- Sequences "Remove" (previous next step 4): confirmed fine. Removing message 1 moves focus to the new message 1
  text ("Message 1 text"); removing any other moves focus to the message before it. No change.
- Keyboard audit of Account and Connections (previous next step 5), found:
  1. Connections and Sequences still had their own copy of the "could not load" box; its Try again removed itself and
     focus fell to the page body (the shared LoadError fix from PR #67 did not reach them).
  2. Connections: Sync now and Disconnect had no busy guard. A quick second Sync now sent a second request and the
     server's sync rate limit then showed an error right after "Sync queued.".
  3. Account (sessions, view as, password, export, delete account): no control removes itself without a focus target;
     busy guards in place. No change.
- PR #66 merged with the new main would have failed the new "no own Try again button" test (Billing had its own).
- GitHub Actions still does not start jobs ("account is locked due to a billing issue").

### Fixed and merged (merge commit, code only, display only)
- PR #68 `agent/20261207-try-again-all`: Connections and Sequences use LoadError. New test/try-again-shared.test.ts
  (3 tests, all fail on the old code) also checks that no page in client/src/pages/app renders its own Try again.
  Browser checked on the built site at 375px with the API mocked: focus on main after Try again, list shows, no
  outside requests. Merged as 7a2d2ee.
- PR #69 `agent/20261207-connections-busy`: Sync now and Disconnect are aria-disabled while a row request runs, show
  "Syncing…" or "Disconnecting…", ignore a second press, and their accessible names follow the visible text. New
  test/connections-busy.test.ts (3 tests, all fail on the old code); test/connections-page.test.ts updated. Browser
  checked: two Enter presses send one sync request, focus stays on the button. Merged as d78a242.
- After the merges, on main d78a242: lint, type check, build, API and worker builds, 238 unit tests and 96
  integration tests pass locally.

### Updated, not merged
- PR #66 branch: merged main in (merge commit, no force push) and switched the Billing "could not load the plans" box
  to LoadError so it passes main's new test. 244 unit tests and type check pass on the branch. Still waiting for Fathi
  (checkout page).
- PR #43 merged with main locally: type check, 239 unit tests and 96 integration tests pass. Clean against main.

### Verified live
- Vercel project `eqence` production is still 58bb7ba (created by Fathi); no deployment of agent commits.
  www.eqence.com /, /pricing, /faq, /app answer 200; api.eqence.com /health ok with db up. Nothing to revert.

### Open pull requests
- #43 `agent/20261202-judgeme-connect-error` (API, clearer Judge.me connect errors): mergeable and clean against main.
  Waiting on Needs Fathi 13.
- #66 `agent/20261206-billing-errors-focus` (checkout page, display only): mergeable, tests pass. Waiting on Needs
  Fathi 10.
- Branch feat/outreach-unsubscribe has no PR (see Needs Fathi 8).

### Needs Fathi
1. Please confirm which commit the API and worker on the server (api.eqence.com) are running. PRs #4, #7, #17, #23,
   #25, #41 (API) and #10, #12, #13, #41 (worker) need a server deploy if they are not there yet. The agent does not
   deploy to the server.
2. Vercel does not build agent pushes to main. Redeploy main (now d78a242) in the Vercel dashboard, or check the
   project's Git settings so commits from the agent build. Until then PRs #2, #6, #9, #14, #15, #16, #18, #20, #21,
   #22, #24, #26, #27, #29 to #42 and #44 to #65 and #67 to #69 are not live: the live site still sends visitor IPs to ipapi.co and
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
   no action on it. Still locked on 2026-12-07 (PRs #67 to #69).

### Next steps for the next run
1. Check Vercel for a build of d78a242 or later; if live, verify the public pages, Arabic and Japanese, the language
   menu, the phone Menu button, no request to ipapi.co, translate.googleapis.com or Google Fonts, /api/waitlist
   answering 404, /app loading its chunk, Try again focus, Connections busy buttons, Customers and Leads focus, and the
   app at 375px with no sideways scroll. Revert at once if broken.
2. Check whether GitHub Actions runs again (Needs Fathi 15). Until then, merge only after the full local check.
3. If Fathi answered Needs Fathi 7, 8, 10, 11 or 13, act on it. Keep PRs #43 and #66 mergeable with main.
4. Keyboard audit of Inbox and Comments at 375px with the API mocked for any remaining double press without a busy
   guard (Approve, Publish, Regenerate) and any control without a focus target after it is removed.
5. Admin pages (AdminBlog, AdminContent, AdminUsers): same busy guard and Try again audit.
