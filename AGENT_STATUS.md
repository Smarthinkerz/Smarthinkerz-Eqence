# Eqence agent status

## Current run
Started 2026-12-08 02:37 Muscat (UTC+4). Status: IN PROGRESS.

## Last run
Started 2026-12-07 20:37 Muscat (UTC+4), finished 2026-12-07 20:52 Muscat. Status: FINISHED.

### Audited
- main 5b9dd60: pnpm install, lint, type check, build, API and worker builds, 242 unit tests and 96 integration tests
  (local throwaway Postgres 16, outside services stubbed) all clean. No new issues, PR comments or answers from Fathi.
- Busy feedback (previous next step 4), found:
  1. Inbox and Comments cards: Approve and post and Discard kept their label while the request ran; pressing Remove
     made Draft a reply say "Drafting…".
  2. AdminUsers: Make admin/Make user and Disable/Re-enable said nothing while the change ran, and nothing stopped a
     second change (same or another row) before the list reloaded.
- Blog delete (previous next step 5): after a delete the post list opened with focus on the page body and nothing said.
- GitHub Actions still does not start jobs ("account is locked due to a billing issue").

### Fixed and merged (merge commit, code only, display only)
- PR #71 `agent/20261207-inbox-busy-text`: the card records which request runs; only the pressed button shows
  "Posting…" (or "Copying…"), "Discarding…", "Drafting…" or "Removing…". New test/inbox-busy-text.test.ts (4 tests,
  all fail on the old code). Browser checked at 375px with the API mocked: "Discarding…" on the focused button, a
  second Enter sends nothing, the other card unchanged, no outside requests. Merged as b627cf1.
- PR #72 `agent/20261207-admin-users-busy`: a running change marks all row buttons aria-disabled, the pressed one says
  "Updating role…", "Disabling…" or "Enabling…", presses are ignored (before the confirm) until the list reloads.
  New test/admin-users-busy.test.ts (4 tests, all fail on the old code). Browser checked: one PATCH despite a second
  Enter and a press on another row, success note shown, 375px, no outside requests. Merged as ecda0a8.
- PR #73 `agent/20261207-blog-delete-focus`: after a delete the list focuses its "Blog posts" heading (with a focus
  ring) and says "Post deleted."; the history state is cleared so a reload stays quiet. New
  test/blog-delete-focus.test.ts (4 tests, all fail on the old code). Browser checked: focus on the heading, note
  announced, quiet after reload, one DELETE, 375px, no outside requests. Merged as e6cc5a9.
- After the merges, on main e6cc5a9: lint, type check, build, API and worker builds, 254 unit tests and 96
  integration tests pass locally.

### Verified live
- No new production deployment (last GitHub deployment 277ca83 by vercel[bot], June). www.eqence.com /, /pricing,
  /faq, /app answer 200; api.eqence.com /health ok with db up. The live bundle still contains ipapi.co and
  translate.googleapis and /api/waitlist still answers (405 to GET), so it is still the old build. Nothing to revert.

### Open pull requests
- #43 `agent/20261202-judgeme-connect-error` (API, clearer Judge.me connect errors): merges cleanly with main e6cc5a9;
  type check and 255 unit tests pass on the local merge. Waiting on Needs Fathi 13.
- #66 `agent/20261206-billing-errors-focus` (checkout page, display only): merges cleanly with main e6cc5a9; type
  check and 260 unit tests pass on the local merge. Waiting on Needs Fathi 10.
- Branch feat/outreach-unsubscribe has no PR (see Needs Fathi 8).

### Needs Fathi
1. Please confirm which commit the API and worker on the server (api.eqence.com) are running. PRs #4, #7, #17, #23,
   #25, #41 (API) and #10, #12, #13, #41 (worker) need a server deploy if they are not there yet. The agent does not
   deploy to the server.
2. Vercel does not build agent pushes to main. Redeploy main (now e6cc5a9) in the Vercel dashboard, or check the
   project's Git settings so commits from the agent build. Until then PRs #2, #6, #9, #14, #15, #16, #18, #20, #21,
   #22, #24, #26, #27, #29 to #42 and #44 to #65 and #67 to #73 are not live: the live site still sends visitor IPs to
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
   no action on it. Still locked on 2026-12-07 20:47 Muscat (PRs #71 to #73).

### Next steps for the next run
1. Check Vercel for a build of e6cc5a9 or later; if live, verify the public pages, Arabic and Japanese, the language
   menu, the phone Menu button, no request to ipapi.co, translate.googleapis.com or Google Fonts, /api/waitlist
   answering 404, /app loading its chunk, Try again focus, Connections and Inbox busy text, AdminUsers busy text,
   AdminBlog Unpublish and Delete focus, and the app at 375px with no sideways scroll. Revert at once if broken.
2. Check whether GitHub Actions runs again (Needs Fathi 15). Until then, merge only after the full local check.
3. If Fathi answered Needs Fathi 7, 8, 10, 11 or 13, act on it. Keep PRs #43 and #66 mergeable with main.
4. Keyboard and screen reader audit of AdminOps (audit log, security, system tabs) and AdminDashboard: Try again
   focus, buttons that remove themselves, busy text and guards.
5. Then the same audit for Leads, Customers, Sequences send/schedule and BrandVoice save buttons.

## Previous run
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
