# Eqence agent status

## Current run
Started 2026-12-09 14:36 Muscat (UTC+4). Status: IN PROGRESS.

## Last run
Started 2026-12-09 08:37 Muscat (UTC+4), finished 2026-12-09 09:05 Muscat. Status: FINISHED.

### Audited
- main 1e3ca1b: pnpm install, lint, type check, build, API and worker builds, 294 unit tests and 96 integration tests
  (local throwaway Postgres 16, outside services stubbed) all clean. No new issues, PR comments or answers from Fathi.
- Stale write audit (previous next step 5): Inbox reply editing (the 4 second refresh only resets a reply when its
  stored text changes, OK), Brand voice (Save does not write back over the form, OK), Sequences editor (bug 1),
  Admin Users (bug 2).
  1. Sequences: Save closed the form when the request returned, so text typed during the save was silently lost, and
     saving a new sequence again would have created a duplicate.
  2. Out of order answers: Inbox filters, Customers search and stage, Leads stage, Admin Users search and paging
     showed whichever answer arrived last, so a slow answer for an old filter replaced the one for the new filter.
- Found, not fixed yet: Customers detail reload (after saving notes or tags) writes the loaded record over the notes,
  tags, email and phone form, so text typed during that reload is lost (next step 3).
- GitHub Actions still does not start jobs ("account is locked due to a billing issue").

### Fixed and merged (merge commit, code only, app pages)
- PR #86 `agent/20261209-sequence-save-keep-edits`: the form closes only if nothing changed during the save; otherwise
  it stays open with the newer text, takes the saved id (next Save updates, no duplicate) and says "Sequence saved.
  Changes made during the save are not saved yet." (client/src/lib/sequences.ts, 5 new tests). Browser check at
  375px, slow mocked save: typed text kept, one POST then one PUT, one sequence, no outside requests. Merged as 08ae5df.
- PR #87 `agent/20261209-latest-list-results`: new client/src/lib/latest.ts (3 tests) keeps only the newest answer
  on Inbox, Customers, Leads and Admin Users. Browser check at 375px: on the old code Inbox showed "Needs reply" rows
  after pressing "Replied" and Customers showed results for "al" after typing "alex"; fixed code shows the selected
  filter. No sideways scroll, no outside requests. Merged as f0ba77e.
- After the merges, on main f0ba77e: lint (no new warnings), type check, build and 302 unit tests pass. #43, #66 and
  #83 still merge cleanly.

### Verified live
- No new production deployment (Vercel project "eqence" latest is still 58bb7ba, 2026-11-22; none created since).
  www.eqence.com /, /pricing, /faq, /app answer 200; api.eqence.com /health ok with db up. Live bundle
  index-DRLGx3Pm.js. Nothing to revert.

### Open pull requests
- #43 `agent/20261202-judgeme-connect-error` (API): merges cleanly with f0ba77e. Waiting on Needs Fathi 13.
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
   f0ba77e). Until then PRs #2 to #42, #44 to #65 and #67 to #87 (web parts) are not live: the live site still sends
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
   2026-12-09 08:55 Muscat (PRs #86, #87).

### Next steps for the next run
1. Check the Vercel project "eqence" for a build of f0ba77e or later; if live, verify the public pages, Arabic and
   Japanese, the language menu, the phone Menu button, no request to ipapi.co, translate.googleapis.com or Google
   Fonts, /api/waitlist answering 404, /app loading its chunk, the app at 375px with no sideways scroll. Revert at once
   if broken.
2. Check whether GitHub Actions runs again (Needs Fathi 15). Until then, merge only after the full local check.
3. Customers detail: keep notes, tags, email and phone typed during a reload (Customers.tsx Detail load sets the
   whole form). Then check Account and AdminOps for the same pattern.
4. If Fathi answered Needs Fathi 7, 8, 10, 11 or 13, act on it. Keep PRs #43, #66 and #83 mergeable with main.
5. Finish the public copy review: FAQ answers, InfoPages and Legal (English), and the Arabic and Japanese strings for
   claims that differ from the English.

## Previous run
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

