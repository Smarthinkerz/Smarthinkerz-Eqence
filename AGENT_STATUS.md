# Eqence agent status

## Current run
Started 2026-12-09 20:37 Muscat (UTC+4). Status: IN PROGRESS.

## Last run
Started 2026-12-09 14:36 Muscat (UTC+4), finished 2026-12-09 14:47 Muscat. Status: FINISHED.

### Audited
- main f0ba77e: pnpm install, lint, type check, build, API and worker builds, 302 unit tests and 96 integration tests
  (local throwaway Postgres 16, outside services stubbed) all clean. No new issues, PR comments or answers from Fathi.
- Customers detail reload (previous next step 3), confirmed in the browser on the old build:
  1. Changing the stage reloaded the customer and wiped any unsaved notes, tags, email or phone edit.
  2. Text typed while Save was in flight was replaced by the stored record.
- Account and AdminOps checked for the same pattern: Account OK (checked last run, nothing else writes that state).
  Admin > Audit log search and paging showed whichever answer arrived last (same bug as the lists fixed in #87).
- Public copy (previous next step 5, partly): no en or em dash characters in client, API or package strings. Every
  English FAQ claim checked against the code (Judge.me only, six hour resync, minus 0.4 alert, banned phrases refused,
  token in the vault, allowance resets on the first of the month): all match.
- GitHub Actions still does not start jobs (runs for f0ba77e failed without running, billing lock).

### Fixed and merged (merge commit, code only, app and admin pages)
- PR #88 `agent/20261209-customer-reload-keep-edits`: new client/src/lib/customerForm.ts merges a reload into the
  form, keeping every field that differs from the last stored value; after a save with text typed meanwhile the note
  says "Saved. Changes made during the save are not saved yet." (5 new tests, the page check fails on the old code).
  Browser check at 375px, API mocked with a slow save: tags edit kept across a stage change, typed note kept, no
  sideways scroll, no outside requests. Merged as 55d966f.
- PR #89 `agent/20261209-audit-latest-results`: Audit log uses latestRequest() so only the newest search or page
  answer is shown (1 new test, fails on the old code). Browser check at 375px: old build showed rows for "log" after
  typing "login", new build shows "login" rows. Merged as 36ed283.
- After the merges, on main 36ed283: lint (no new warnings), type check, build and 308 unit tests pass. #43, #66 and
  #83 still merge cleanly.

### Verified live
- No new production deployment (Vercel project "eqence" latest is still 58bb7ba, 2026-11-22). www.eqence.com /,
  /pricing, /faq, /app answer 200; api.eqence.com /health ok with db up. Live bundle index-DRLGx3Pm.js. Nothing to
  revert.

### Open pull requests
- #43 `agent/20261202-judgeme-connect-error` (API): merges cleanly with 36ed283. Waiting on Needs Fathi 13.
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
   36ed283). Until then PRs #2 to #42, #44 to #65 and #67 to #89 (web parts) are not live: the live site still sends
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
   2026-12-09 14:45 Muscat (PRs #88, #89).

### Next steps for the next run
1. Check the Vercel project "eqence" for a build of 36ed283 or later; if live, verify the public pages, Arabic and
   Japanese, the language menu, the phone Menu button, no request to ipapi.co, translate.googleapis.com or Google
   Fonts, /api/waitlist answering 404, /app loading its chunk, the app at 375px with no sideways scroll. Revert at once
   if broken.
2. Check whether GitHub Actions runs again (Needs Fathi 15). Until then, merge only after the full local check.
3. Finish the public copy review: InfoPages (about, demo, contact) and Legal (English), then the Arabic and Japanese
   FAQ and home strings for claims that differ from the English.
4. Look for other pages whose reload after a save or action replaces a form wholesale (Connections, Brand voice
   advanced fields, Admin site settings), and other lists still without the newest answer guard (Admin Ops sessions,
   bans and keys after an action, Leads stats).
5. If Fathi answered Needs Fathi 7, 8, 10, 11 or 13, act on it. Keep PRs #43, #66 and #83 mergeable with main.

## Previous run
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

