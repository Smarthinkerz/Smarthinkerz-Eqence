# Eqence agent status

## Current run
Started 2026-12-06 20:36 Muscat (UTC+4). Status: IN PROGRESS.

## Last run
Started 2026-12-06 14:36 Muscat (UTC+4), finished 2026-12-06 14:50 Muscat. Status: FINISHED.

### Audited
- main 1231879: pnpm install, lint, type check, build, worker build, 210 unit tests and 96 integration tests (local
  throwaway Postgres 16, outside services stubbed) all clean. No new issues, PR comments or answers from Fathi (Needs
  Fathi 7, 8, 10, 11, 13 still open).
- Admin Users page (previous next step 3): the API returns 50 accounts per page but the page never asked for page 2,
  so accounts past the newest 50 were reachable only by search. Success text read "Make admin: email".
- Public site chats (previous next step 4), keyboard at 375px with the API mocked:
  1. Assistant (SiteChat): Send natively disabled once the field clears, and a suggested question unmounts its own
     button, so focus fell to the page body. The whole message list was a live region, reading out the visitor's own
     question and "Writing…".
  2. Demo (DemoChat): "Draft a reply" natively disabled while busy (focus dropped). The result box was a live region
     that mounts with its content, which screen readers often skip.

### Fixed and merged (merge commits, code only, display only, CI green)
- PR #63 `agent/20261206-admin-users-paging`: Previous and Next (aria-disabled), "Showing x to y of n", page 1 on a
  new search, fallback to page 1 if a page comes back empty, range counted from the page on screen; plain confirm
  and success sentences ("name@example.com is now an admin."). New test/admin-users-paging.test.ts (7 tests, all
  fail on the old code; also checks the page size matches the API limit). Merged as d11fa6a.
- PR #64 `agent/20261206-chat-focus-announce`: aria-disabled Send and Draft a reply (busy and empty presses still
  ignored), focus to the question field after sending, answers announced from always mounted status regions. New
  test/chat-focus-announce.test.ts (5 tests, 4 fail on the old code). Merged as 0343922.
- Both browser checked on the built site at 375px with the API mocked (focus targets, live region text, no second
  request while busy or on the last page, page 375px wide, no requests to outside hosts). After the last merge:
  lint, type check, build, worker build, 222 unit tests and 96 integration tests pass locally; CI on 0343922 green.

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
2. Vercel does not build agent pushes to main. Redeploy main (now 0343922) in the Vercel dashboard, or check the
   project's Git settings so commits from the agent build. Until then PRs #2, #6, #9, #14, #15, #16, #18, #20, #21,
   #22, #24, #26, #27, #29 to #42 and #44 to #64 are not live: the live site still sends visitor IPs to ipapi.co and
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
1. Check Vercel for a build of 0343922 or later; if live, verify the public pages, Arabic and Japanese, the language
   menu, the phone Menu button, no request to ipapi.co, translate.googleapis.com or Google Fonts, /api/waitlist
   answering 404, /app loading its chunk, the plan cards, app error text and save messages, two factor setup focus,
   Connections status text, busy buttons keeping focus (app, admin, Inbox, site chats), Admin Users paging, and the
   app at 375px with no sideways scroll. Revert at once if anything breaks.
2. If Fathi answered Needs Fathi 7, 8, 10, 11 or 13, act on it (10: open the Billing PR, using LiveNote and LiveText
   for its error and "This takes a few seconds" note, errorText, and aria-disabled while busy; merge only with his go).
3. Sequences: "Add step" turns natively disabled while focused when the last allowed step is added (drops focus).
   Check with the keyboard and fix with the aria-disabled pattern plus a guard if confirmed.
4. Admin user audit (GET /api/v1/admin/users/:id/audit) is capped at 50 rows with no paging; check whether the UI
   uses it and whether it says when there are more.
5. Keep PR #43 rebased on main if it stops merging cleanly.

## Previous run
Started 2026-12-06 08:36 Muscat (UTC+4), finished 2026-12-06 08:58 Muscat. Status: FINISHED.

### Audited
- main 6c2acc0: pnpm install, lint, type check, build, 198 unit tests and 96 integration tests (local throwaway
  Postgres 16, outside services stubbed) all clean. No new issues, PR comments or answers from Fathi (Needs Fathi 7, 8,
  10, 11, 13 still open).
- Admin Audit log, Security, System and Users pages (previous next step 3), and Inbox and Sequences confirm flows
  (previous next step 4), keyboard at 375px with the API mocked:
  1. Audit paging: Next on the last page turned natively disabled while focused, dropping focus to the page body.
  2. Security and System: End, End all, Remove ban, Revoke, Retry and Retry all remove the pressed button when the list
     reloads, so focus fell to the page body; "I have saved it" did the same.
  3. Create key, Ban, Retry and Export CSV had no busy guard: two quick Enters on Create key created two API keys.
  4. Copy (new API key) gave no feedback and failed silently. Row buttons did not say which row they act on.
  5. Inbox review cards (Approve, Discard, Draft a reply, Remove) still used native disabled while busy (missed by
     PR #57): focus dropped to the page body, and after a failed request nothing put it back.
  Users page was fine (role and disable buttons keep the same DOM node, confirm guards double presses). Sequences
  Delete already moves focus after delete; declined confirm leaves focus on the button.

### Fixed and merged (merge commits, code only, display only, CI green)
- PR #61 `agent/20261206-admin-ops-focus`: aria-disabled paging, busy guards, focus to the section heading after a row
  goes (Create key after "I have saved it", the IP field after Ban address), Copy feedback, row specific button names.
  New test/admin-ops-focus.test.ts (8 of 8 fail on the old code). Merged as f1ec782.
- PR #62 `agent/20261206-inbox-busy-focus`: PR #57 pattern for the Inbox card; native disabled kept for an empty reply
  and no AI replies left. New test/inbox-busy-focus.test.ts (4 of 4 fail on the old code). Merged as 1231879.
- Both browser checked on the built site at 375px with the API mocked (focus targets, live region text, a second
  press while busy sends nothing, page 375px wide, no requests to outside hosts). After the last merge: lint, type
  check, build, worker build, 210 unit tests and 96 integration tests pass locally; CI on 1231879 green.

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
2. Vercel does not build agent pushes to main. Redeploy main (now 1231879) in the Vercel dashboard, or check the
   project's Git settings so commits from the agent build. Until then PRs #2, #6, #9, #14, #15, #16, #18, #20, #21,
   #22, #24, #26, #27, #29 to #42 and #44 to #62 are not live: the live site still sends visitor IPs to ipapi.co and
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
1. Check Vercel for a build of 1231879 or later; if live, verify the public pages, Arabic and Japanese, the language
   menu, the phone Menu button, no request to ipapi.co, translate.googleapis.com or Google Fonts, /api/waitlist
   answering 404, /app loading its chunk, the plan cards, app error text and save messages, two factor setup focus,
   Connections status text, busy buttons keeping focus (app, admin, Inbox), and the app at 375px with no sideways
   scroll. Revert at once if anything breaks.
2. If Fathi answered Needs Fathi 7, 8, 10, 11 or 13, act on it (10: open the Billing PR, using LiveNote and LiveText
   for its error and "This takes a few seconds" note, errorText, and aria-disabled while busy; merge only with his go).
3. Admin Users page: the list shows only what the API returns (check whether /api/v1/admin/users pages or caps rows
   and whether the page says so when total is larger than the rows shown); success text reads "Make admin: email",
   consider plainer wording.
4. Public site chat (SiteChat, DemoChat): Send button natively disabled while busy; check where focus is after a
   reply with the keyboard and whether the answer is announced.
5. Keep PR #43 rebased on main if it stops merging cleanly.
