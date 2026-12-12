# Eqence agent status

## Current run
Started 2026-12-12 20:36 Muscat (UTC+4). Status: RUNNING.

## Last run
Started 2026-12-09 20:37 Muscat (UTC+4), finished 2026-12-09 20:42 Muscat. Status: FINISHED.

### Audited
- main 36ed283: pnpm install, lint (1 old warning, AdminContent load on mount), type check, build and 308 unit tests
  all clean. No new issues, PR comments or answers from Fathi. GitHub Actions still fails without running (billing lock).
- Remote branches fix/site-claims, fix/videos-wait-for-setting and merge/engine are Fathi's October history with no
  merge base with main; not new work, nothing to do.
- Stale write audit (previous next step 4): Connections (reload only replaces the store list, OK), Brand voice (loads
  once, OK), Admin site settings (already keeps edits through draftAfterSave, OK), Leads (already guarded, OK).
  Bug found in Admin Ops: on Admin > System a 30 second refresh that answered after a Retry's reload put the replayed
  job back in the failed list; Admin > Security had the same race between its first load and the reload after End,
  Remove ban or Revoke.
- Public copy (previous next step 3, now finished): About, Contact and Demo (English) match the code (four sentiment
  labels, nothing posted before approval, replies in the customer's language, no account demo at /#demo). Live
  Terms and Privacy text (from api.eqence.com/api/content) match the code: approval before posting, token stored
  encrypted apart from the main database, Anthropic as AI provider, listed hosting and mail providers. "Unsubscribe
  from non essential emails" is not broken: the code sends only password reset, email confirmation and negative
  review alerts. Arabic FAQ: all 15 answers carry the same numbers and product names as English. Japanese and Arabic
  strings: no number differs from English (only "two months" and "Three steps" written as digits).

### Fixed and merged (merge commit, code only, admin page)
- PR #90 `agent/20261209-adminops-latest`: new onlyLatest() helper in client/src/lib/latest.ts; Admin Security and
  System panels let only the newest load write (2 new tests, the panel test fails on the old code). Browser check at
  375px, API mocked with the 30 second refresh held back: old build shows the retried job again, new build shows "No
  failed jobs." No sideways scroll, no outside requests. Merged as 75a2ebc.
- After the merge: lint (no new warnings), type check, build and 310 unit tests pass. #43, #66 and #83 still merge
  cleanly with 75a2ebc.

### Verified live
- No new production deployment (Vercel project "eqence" latest is still 58bb7ba, 2026-11-22). www.eqence.com /,
  /pricing, /faq, /app answer 200; api.eqence.com /health ok with db up. Live bundle index-DRLGx3Pm.js. Nothing to
  revert.

### Open pull requests
- #43 `agent/20261202-judgeme-connect-error` (API): merges cleanly with 75a2ebc. Waiting on Needs Fathi 13.
- #66 `agent/20261206-billing-errors-focus` (checkout page, display only): merges cleanly. Waiting on Needs Fathi 10.
- #83 `agent/20261208-server-copy` (draft, API and assistant copy): merges cleanly. Held for the server deploy, see
  Needs Fathi 13.
- Branch feat/outreach-unsubscribe has no PR (see Needs Fathi 8).

### Needs Fathi
1. Please confirm which commit the API and worker on the server (api.eqence.com) are running. PRs #4, #7, #17, #23,
   #25, #41 (API) and #10, #12, #13, #41 (worker) need a server deploy if they are not there yet. The agent does not
   deploy to the server.
2. www.eqence.com runs 58bb7ba (your Nov 22 Vercel deploy of fix/function-and-tap). Vercel has not created any
   deployment for pushes to main since then, so the Git trigger is not firing. In the Vercel project "eqence": check
   Settings > Git (connected repository after the rename to Smarthinkerz/Smarthinkerz-Eqence, Ignored Build Step) and
   redeploy main (now 75a2ebc). Until then PRs #2 to #42, #44 to #65 and #67 to #90 (web parts) are not live: the
   live site still sends visitor IPs to ipapi.co and Google (not listed in the privacy policy), and the unprotected
   www.eqence.com/api/waitlist mail endpoint is reachable. A second Vercel project "smarthinkerz-eqence" exists with
   no recent deployments; consider removing it. Still the most important item.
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
   (No outreach or marketing email is sent today, so the privacy policy unsubscribe line holds as is.)
9. Review the limits listed in the README "Request limits" table and say if any should differ.
10. Billing page: PR #66 is ready for review (display only, no price, plan, checkout URL, webhook or order change).
   Merge it, or say the agent may merge it.
11. PR #31 removed the 15 machine translated menu languages. If you want more languages, they need reviewed text in
   I18nContext.tsx (or a translation provider named in the privacy policy).
12. After the Vercel redeploy, the RESEND_API variable in the Vercel project is no longer used by any code and can be
   deleted there (the API server uses its own RESEND_API_KEY).
13. PRs #43 and #83 (API only): review and merge them, then include them in the next server deploy of
   api.eqence.com. Or say the agent may merge API only PRs that wait for your next server deploy.
14. Optional: a native Arabic and Japanese speaker could review the five screen reader labels from PR #48
   (home.hero_region, home.video.*) in client/src/contexts/I18nContext.tsx.
15. GitHub Actions is not starting jobs for this account ("account is locked due to a billing issue"). Still locked
   on 2026-12-09 20:40 Muscat. Account matter, the agent takes no action on it.

### Next steps for the next run
1. Check the Vercel project "eqence" for a build of 75a2ebc or later; if live, verify the public pages, Arabic and
   Japanese, the language menu, the phone Menu button, no request to ipapi.co, translate.googleapis.com or Google
   Fonts, /api/waitlist answering 404, /app loading its chunk, Admin System and Security, the app at 375px with no
   sideways scroll. Revert at once if broken.
2. Check whether GitHub Actions runs again (Needs Fathi 15). Until then, merge only after the full local check.
3. Look for actions that can run twice: buttons in Inbox (approve, reject, regenerate), Comments and Billing that do
   not ignore a second press while the first request runs (Admin Ops and Sequences already do).
4. Look at the remaining interval refreshes (Inbox 4 second refresh, Admin Dashboard) for the same out of order
   answer race fixed in #90.
5. If Fathi answered Needs Fathi 7, 8, 10, 11 or 13, act on it. Keep PRs #43, #66 and #83 mergeable with main.

## Previous run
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
