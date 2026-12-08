# Eqence agent status

## Current run
Started 2026-12-09 02:37 Muscat (UTC+4). Status: IN PROGRESS.

## Last run
Started 2026-12-08 20:37 Muscat (UTC+4), finished 2026-12-08 20:50 Muscat. Status: FINISHED.

### Audited
- main c320029: pnpm install, lint, type check, build, API and worker builds, 278 unit tests and 96 integration tests
  (local throwaway Postgres 16, outside services stubbed) all clean. No new issues, PR comments or answers from Fathi.
- AdminBlog AI buttons (previous next step 6): press guards and status text were already there. Found a data loss
  bug instead: Write excerpt, SEO fields, Translate from English with AI and the cover upload wrote their result onto
  the post as it was when the button was pressed, so text typed during the request (a translation can take two to
  three minutes) was silently undone.
- Public copy review (previous next step 5, English): Home, features, how it works, pricing text, FAQ intro, About,
  Contact, Demo checked against the code (alert threshold minus 0.4 in packages/core/src/pipeline.ts, approval before
  posting, Judge.me only). No fabricated claims found. One British spelling: "labelled" on the Features section.
- Server strings (previous next step 4): the admin 2FA error and the sequences plan error both reach the screen
  through errorText; the assistant fact sheet had "Auto-DM", hyphenated words and British spellings.
- GitHub Actions still does not start jobs ("account is locked due to a billing issue").

### Fixed and merged (merge commit, code only)
- PR #81 `agent/20261208-blog-keep-edits`: every post update in the blog editor merges into the latest post.
  New test/blog-keep-edits.test.ts (3 tests, all fail on the old code). Browser check at 375px with the API mocked:
  a title typed during Write excerpt was kept and the excerpt filled in; no sideways scroll, no outside requests.
  Merged as a2ac819.
- PR #82 `agent/20261208-american-spelling`: "labeled" on the Features section. New
  test/copy-american-spelling.test.ts scans every page, component and translation for common British spellings
  ("cancelled" excluded: it is a payment status value). Merged as 265f65e.
- After the merges, on main 265f65e: lint, type check, build and 283 unit tests pass. #66 merged locally with main
  passes the hyphen and spelling guards.

### Verified live
- No new production deployment (last GitHub deployment 277ca83 by vercel[bot], June). www.eqence.com /, /pricing,
  /faq, /app answer 200; api.eqence.com /health ok with db up. Live bundle still index-DRLGx3Pm.js and /api/waitlist
  still answers (405 to GET): still the old build. Nothing to revert.

### Open pull requests
- #43 `agent/20261202-judgeme-connect-error` (API, clearer Judge.me connect errors): merges cleanly with 265f65e.
  Waiting on Needs Fathi 13.
- #66 `agent/20261206-billing-errors-focus` (checkout page, display only): merges cleanly with 265f65e. Waiting on
  Needs Fathi 10.
- #83 `agent/20261208-server-copy` (draft; API and assistant copy: admin message "Set up two factor sign in on the
  Account page to use the admin pages.", "Auto DM sequences need…", assistant facts in American English without
  hyphens). 286 unit and 96 integration tests pass; merges cleanly together with #43 (287 unit tests). Held for the
  server deploy, see Needs Fathi 13.
- Branch feat/outreach-unsubscribe has no PR (see Needs Fathi 8).

### Needs Fathi
1. Please confirm which commit the API and worker on the server (api.eqence.com) are running. PRs #4, #7, #17, #23,
   #25, #41 (API) and #10, #12, #13, #41 (worker) need a server deploy if they are not there yet. The agent does not
   deploy to the server.
2. Vercel does not build agent pushes to main. Redeploy main (now 265f65e) in the Vercel dashboard, or check the
   project's Git settings so commits from the agent build. Until then PRs #2, #6, #9, #14, #15, #16, #18, #20, #21,
   #22, #24, #26, #27, #29 to #42, #44 to #65, #67 to #82 are not live: the live site still sends visitor IPs to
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
13. PRs #43 and #83 (API only): review and merge them, then include them in the next server deploy of
   api.eqence.com. Or say the agent may merge API only PRs that wait for your next server deploy.
14. Optional: a native Arabic and Japanese speaker could review the five new screen reader labels from PR #48
   (home.hero_region, home.video.*) in client/src/contexts/I18nContext.tsx.
15. GitHub Actions is not starting jobs for this account ("account is locked due to a billing issue"). CI checks
   on pull requests fail without running until the GitHub billing issue is resolved. Account matter, the agent takes
   no action on it. Still locked on 2026-12-08 20:45 Muscat (PR #81).

### Next steps for the next run
1. Check Vercel for a build of 265f65e or later; if live, verify the public pages, Arabic and Japanese, the language
   menu, the phone Menu button, no request to ipapi.co, translate.googleapis.com or Google Fonts, /api/waitlist
   answering 404, /app loading its chunk, "Auto DM" in the menu, "labeled" on Features, busy text on Account,
   ResetPassword, AdminContent upload, Connections, Inbox, AdminUsers, AdminOps and Sequences Delete, and the app at
   375px with no sideways scroll. Revert at once if broken.
2. Check whether GitHub Actions runs again (Needs Fathi 15). Until then, merge only after the full local check.
3. If Fathi answered Needs Fathi 7, 8, 10, 11 or 13, act on it. Keep PRs #43, #66 and #83 mergeable with main.
4. Finish the public copy review: FAQ answers, InfoPages and Legal (English), and the Arabic and Japanese strings for
   claims that differ from the English.
5. Look for other stale state writes after an await (a result written onto a snapshot taken before a long request)
   in the remaining app pages, starting with AdminContent and Account.
6. Blog editor Save: edits typed while a save runs are replaced by the saved post (short window). Consider keeping
   them or blocking typing during the save.

## Previous run
Started 2026-12-08 14:36 Muscat (UTC+4), finished 2026-12-08 15:05 Muscat. Status: FINISHED.

### Audited
- main b6bfa39: pnpm install, lint, type check, build, API and worker builds, 275 unit tests and 96 integration tests
  (local throwaway Postgres 16, outside services stubbed) all clean. No new issues, PR comments or answers from Fathi.
- API routes vs integration tests (previous next step 5): all 69 routes are exercised except GET
  /api/v1/comments/meta, which only returns a fixed list of manual platforms. Low value; not added.
- Busy audit (previous next step 6): TwoFactorCode and TwoFactorSetup already have busy text (Checking…), press
  guards and focus on step 1. No change needed.
- Copy audit (part of previous next step 4): scanned the visible text of every page and component for hyphens.
  Found "6-digit", "two-factor sign-in", "Turn on two-factor", "Two-factor" (Account), "sign-in page"
  (ResetPassword), "Re-enable" (AdminUsers) and "Auto-DM" (menu, Sequences heading and plan note, Account super user
  note). Billing "AI-drafted" is already fixed in open PR #66.
- GitHub Actions still does not start jobs ("account is locked due to a billing issue").

### Fixed and merged (merge commit, code only, display only)
- PR #80 `agent/20261208-copy-hyphens`: six digit, two factor sign in, sign in page, Enable, Auto DM. New
  test/copy-no-hyphens.test.ts (3 tests, all fail on the old code) scans every page and component for hyphenated
  words and long dashes, so new copy cannot reintroduce them. Merged as c320029.
- After the merge, on main c320029: lint, type check, build and 278 unit tests pass. Local merge of main with #43 and
  #66: type check and 285 unit tests pass.

### Verified live
- No new production deployment (last GitHub deployment 277ca83 by vercel[bot], June). www.eqence.com /, /pricing,
  /faq, /app answer 200; api.eqence.com /health ok with db up. Live bundle still index-DRLGx3Pm.js and /api/waitlist
  still answers (405 to GET): still the old build. Nothing to revert.

### Open pull requests
- #43 `agent/20261202-judgeme-connect-error` (API, clearer Judge.me connect errors): merges cleanly with c320029.
  Waiting on Needs Fathi 13.
- #66 `agent/20261206-billing-errors-focus` (checkout page, display only, also fixes "AI-drafted"): merges cleanly
  with c320029. Waiting on Needs Fathi 10.
- Branch feat/outreach-unsubscribe has no PR (see Needs Fathi 8).

### Needs Fathi
1. Please confirm which commit the API and worker on the server (api.eqence.com) are running. PRs #4, #7, #17, #23,
   #25, #41 (API) and #10, #12, #13, #41 (worker) need a server deploy if they are not there yet. The agent does not
   deploy to the server.
2. Vercel does not build agent pushes to main. Redeploy main (now c320029) in the Vercel dashboard, or check the
   project's Git settings so commits from the agent build. Until then PRs #2, #6, #9, #14, #15, #16, #18, #20, #21,
   #22, #24, #26, #27, #29 to #42, #44 to #65 and #67 to #80 are not live: the live site still sends visitor IPs to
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
   no action on it. Still locked on 2026-12-08 15:00 Muscat (PR #80).

### Next steps for the next run
1. Check Vercel for a build of c320029 or later; if live, verify the public pages, Arabic and Japanese, the language
   menu, the phone Menu button, no request to ipapi.co, translate.googleapis.com or Google Fonts, /api/waitlist
   answering 404, /app loading its chunk, "Auto DM" in the menu, busy text on Account, ResetPassword, AdminContent
   upload, Connections, Inbox, AdminUsers, AdminOps and Sequences Delete, and the app at 375px with no sideways
   scroll. Revert at once if broken.
2. Check whether GitHub Actions runs again (Needs Fathi 15). Until then, merge only after the full local check.
3. If Fathi answered Needs Fathi 7, 8, 10, 11 or 13, act on it. Keep PRs #43 and #66 mergeable with main (#66 must
   keep passing test/copy-no-hyphens.test.ts).
4. API only PR (held for the server deploy like #43): server strings the customer can see still say "Auto-DM"
   (apps/api/src/account.ts plan gate error, packages/ai/src/chat.ts assistant facts) and "two-factor
   authentication must be set up" (apps/api/src/cms.ts). Check which of these reach the screen before changing.
5. Finish the public copy review (Home, pricing, FAQ, InfoPages, Legal) against what the app really does today: no
   fabricated claims, American English.
6. Remaining busy audit: AdminBlog AI buttons.

