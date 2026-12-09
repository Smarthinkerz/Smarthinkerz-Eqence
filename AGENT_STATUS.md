# Eqence agent status

## Current run
Started 2026-12-09 08:37 Muscat (UTC+4). Status: IN PROGRESS.

## Last run
Started 2026-12-09 02:37 Muscat (UTC+4), finished 2026-12-09 02:50 Muscat. Status: FINISHED.

### Audited
- main 265f65e: pnpm install, lint, type check, build, API and worker builds, 283 unit tests and 96 integration tests
  (local throwaway Postgres 16, outside services stubbed) all clean. No new issues, PR comments or answers from Fathi.
- Branches fix/site-claims, fix/videos-wait-for-setting and merge/engine (Fathi, October) are already part of main;
  nothing to do.
- Production check corrected (see Needs Fathi 2): earlier runs read the GitHub deployments list (June, 277ca83). The
  Vercel project "eqence" (www.eqence.com, eqence.com) actually serves 58bb7ba "Merge fix/function-and-tap",
  deployed by Fathi on 2026-11-22 21:23 Muscat. main is that commit plus 164 agent commits; Vercel has created no
  deployment, not even a failed or blocked one, for any push since.
- Stale state writes after an await (previous next step 5), Site content and blog Save (previous next step 6):
  1. Admin > Site content: Save sends only the language on screen, then replaced the whole draft with the stored
     text, so unsaved edits in the other two languages, and anything typed during the save, were silently lost.
  2. Blog editor Save replaced the post with the saved copy, undoing text typed during the save; a new post was also
     loaded again after its first save with the same effect.
  Account page checked: the view as switch writes over a snapshot, but nothing else edits that state; password
  fields are cleared on purpose after a change. No fix needed.
- GitHub Actions still does not start jobs ("account is locked due to a billing issue").

### Fixed and merged (merge commit, code only, admin pages)
- PR #84 `agent/20261209-site-text-keep-edits`: after a save the draft takes the stored text only for fields that were
  saved and not touched since (client/src/lib/siteText.ts). New client/src/lib/siteText.test.ts (7 tests, 2 fail on
  the old code). Browser check at 375px, API mocked: Arabic edit kept after saving English, text typed during the
  save kept and counted as 1 change, no sideways scroll, no outside requests. Merged as 6b98e3f.
- PR #85 `agent/20261209-blog-save-keep-edits`: fields typed during a save keep the new text and the note says
  "Saved as draft. Text typed during the save is not saved yet."; a new post is not loaded again after its first save
  (client/src/lib/keepTyped.ts). New client/src/lib/keepTyped.test.ts (4 tests, 2 fail on the old code). Browser
  check at 375px with a slow mocked save: both cases keep the typed text, no outside requests. Merged as 1e3ca1b.
- After the merges, on main 1e3ca1b: lint (no new warnings), type check, build and 294 unit tests pass. #43, #66 and
  #83 still merge cleanly.

### Verified live
- No new production deployment (Vercel project "eqence" latest is 58bb7ba, 2026-11-22). www.eqence.com /, /pricing,
  /faq, /app answer 200; api.eqence.com /health ok with db up. Live bundle index-DRLGx3Pm.js; /api/waitlist still
  answers (405 to GET). Nothing to revert.

### Open pull requests
- #43 `agent/20261202-judgeme-connect-error` (API): merges cleanly with 1e3ca1b. Waiting on Needs Fathi 13.
- #66 `agent/20261206-billing-errors-focus` (checkout page, display only): merges cleanly. Waiting on Needs Fathi 10.
- #83 `agent/20261208-server-copy` (draft, API and assistant copy): merges cleanly. Held for the server deploy, see
  Needs Fathi 13.
- Branch feat/outreach-unsubscribe has no PR (see Needs Fathi 8).

### Needs Fathi
1. Please confirm which commit the API and worker on the server (api.eqence.com) are running. PRs #4, #7, #17, #23,
   #25, #41 (API) and #10, #12, #13, #41 (worker) need a server deploy if they are not there yet. The agent does not
   deploy to the server.
2. Correction to earlier reports: www.eqence.com runs 58bb7ba (your Nov 22 Vercel deploy of fix/function-and-tap),
   not a June build. Since then Vercel has not created any deployment for pushes to main (no failed or blocked ones
   either), so the Git trigger is not firing. In the Vercel project "eqence": check Settings > Git (connected
   repository after the rename to Smarthinkerz/Smarthinkerz-Eqence, Ignored Build Step) and redeploy main (now
   1e3ca1b). Until then PRs #2 to #42, #44 to #65 and #67 to #85 (web parts) are not live: the live site still sends
   visitor IPs to ipapi.co and Google, and the unprotected www.eqence.com/api/waitlist mail endpoint is reachable.
   A second Vercel project "smarthinkerz-eqence" exists with no recent deployments; consider removing it. Still the
   most important item.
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
   on pull requests fail without running. Account matter, the agent takes no action on it. Still locked on
   2026-12-09 02:45 Muscat (PR #84).

### Next steps for the next run
1. Check the Vercel project "eqence" (list_deployments) for a build of 1e3ca1b or later; if live, verify the public
   pages, Arabic and Japanese, the language menu, the phone Menu button, no request to ipapi.co,
   translate.googleapis.com or Google Fonts, /api/waitlist answering 404, /app loading its chunk, "Auto DM" in the
   menu, "labeled" on Features, Site content and blog Save keeping edits, and the app at 375px with no sideways
   scroll. Revert at once if broken.
2. Check whether GitHub Actions runs again (Needs Fathi 15). Until then, merge only after the full local check.
3. If Fathi answered Needs Fathi 7, 8, 10, 11 or 13, act on it. Keep PRs #43, #66 and #83 mergeable with main.
4. Finish the public copy review: FAQ answers, InfoPages and Legal (English), and the Arabic and Japanese strings for
   claims that differ from the English.
5. Continue the stale write audit in the remaining app pages (Inbox reply editing, Sequences editor, Brand voice,
   AdminUsers) for results written over edits made during a request.

## Previous run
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
