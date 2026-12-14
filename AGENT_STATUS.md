# Eqence agent status

## Current run
Started 2026-12-14 20:36 Muscat (UTC+4). Status: IN PROGRESS.

## Last run
Started 2026-12-14 14:36 Muscat (UTC+4), finished 2026-12-14 14:47 Muscat. Status: FINISHED.

### Audited
- main 42a1e82: pnpm install, lint (0 problems), type check, build and 346 unit tests all clean. `pnpm audit --prod`
  unchanged (1 moderate, esbuild dev server via drizzle-kit, not used at runtime). No new issues, PR comments or
  answers from Fathi since the last run. Clone was shallow again; unshallowed first.
- Next step 4 (sign in, sign up, reset password, two factor code, API mocked). Gaps found: the code step showed
  "That code did not match" for a network failure, an expired sign in step or too many tries; the sign in links under
  the code step changed the heading but kept the code form, with no way back; the reset page showed "The link is
  invalid or has expired" for a network failure, and raw "Invalid token." style text otherwise; a request still running
  for a form that was left could put its message on the next form. Sign up and the reset request were fine (busy
  guard, success notes, focus).

### Fixed and merged (merge commit, code only)
- PR #101 `agent/20261214-auth-step-errors`: new client/src/lib/authErrors.ts (codeErrorText, resetErrorText);
  code step tells network failure, expired step, too many tries and wrong code apart; Back to sign in on the code
  step (sign in page and admin sign in dialog); stale answers ignored; expired reset link offers "Request a new reset
  link" (opens /app/sign-in?mode=forgot). test/auth-step-errors.test.ts (9 tests), one regex in
  auth-success-notes updated. Browser check (Playwright, built site, API mocked, 375px): 11 of 11 checks passed, no
  outside requests. CI passed. Merged as 78dfb93.
- On main 78dfb93: lint 0 problems, type check, build and 355 unit tests pass.

### Verified live
- No new production deployment (Vercel project "eqence" latest is still 58bb7ba, 2026-11-22; none for 78dfb93), so
  nothing merged is live. www.eqence.com /, /pricing, /faq, /app answer 200; api.eqence.com /health ok with db up.
  Nothing to revert.

### Open pull requests
- #43 `agent/20261202-judgeme-connect-error` (API): merges cleanly with 78dfb93. Waiting on Needs Fathi 13.
- #66 `agent/20261206-billing-errors-focus` (checkout page, display only): merges cleanly. Waiting on Needs Fathi 10.
- #83 `agent/20261208-server-copy` (draft, API and assistant copy): merges cleanly. Held for the server deploy, see
  Needs Fathi 13.
- Branch feat/outreach-unsubscribe has no PR (see Needs Fathi 8).

### Needs Fathi
1. Please confirm which commit the API and worker on the server (api.eqence.com) are running. PRs #4, #7, #17, #23,
   #25, #41, #95 (API) and #10, #12, #13, #41 (worker) need a server deploy if they are not there yet. The agent does not
   deploy to the server.
2. www.eqence.com runs 58bb7ba (your Nov 22 Vercel deploy of fix/function-and-tap). Vercel has not created any
   deployment for pushes to main since then, so the Git trigger is not firing. In the Vercel project "eqence": check
   Settings > Git (connected repository after the rename to Smarthinkerz/Smarthinkerz-Eqence, Ignored Build Step) and
   redeploy main (now 78dfb93). Until then PRs #2 to #42, #44 to #65 and #67 to #101 (web parts) are not live: the
   live site still sends visitor IPs to ipapi.co and Google (not listed in the privacy policy), the unprotected
   www.eqence.com/api/waitlist mail endpoint is reachable, and a double press of Draft a reply can use two AI replies.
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
15. Done: GitHub Actions runs again. CI ran all 18 steps and passed for 477a895, 05bd90b and PR #97 (first runs since the
   billing lock). Thank you.
16. Billing page buttons were not changed in the double press audit because they touch checkout. Say if the agent may
   apply the same "stay busy until done" guard there (display and button state only, no price or webhook change).
17. Optional, API (needs a server deploy): the draft endpoint accepts a second draft for an interaction that already
   has an open draft, and each one counts as a billable AI action. PR #92 stops the double press in the web app; a
   server side refusal would also cover two open tabs. Say if you want a PR for it.
18. Done: PR #95 (dependency security patch: hono, @hono/node-server, better-auth) merged this run as 477a895.
   It reaches the API only with the next server deploy of api.eqence.com (Needs Fathi 1).

### Next steps for the next run
1. Check the Vercel project "eqence" for a build of 78dfb93 or later; if live, verify the public pages, Arabic and
   Japanese, the language menu, the phone Menu button, no request to ipapi.co, translate.googleapis.com or Google
   Fonts, /api/waitlist answering 404, /app loading its chunk, sign in and the code step, Inbox, Comments, Customers,
   Brand voice, Account and Admin pages, the app at 375px with no sideways scroll. Revert at once if broken.
2. Keep #43, #66 and #83 mergeable with main (unshallow the clone first); rerun `pnpm audit --prod` and patch any new
   runtime advisory.
3. Wait for the "CI / check" result on every PR before merging, as well as the local check.
4. Auth screens audit is done. Next theme: a fresh look at the public pages' copy (Home, Pricing, FAQ, About,
   Contact, Demo, blog, llms.txt) against what the app does today: no claims beyond the product, American English,
   no dash characters in customer facing copy.
5. Admin Blog editor: the AI draft box is replaced by a new AI result even if edited during the request; low impact,
   note only unless Fathi reports it.
6. If Fathi answered Needs Fathi 7, 8, 10, 11, 13, 16 or 17, act on it.

## Previous run
Started 2026-12-14 08:36 Muscat (UTC+4), finished 2026-12-14 08:58 Muscat. Status: FINISHED.

### Audited
- main 218b983: pnpm install, lint (0 problems), type check, build and 339 unit tests all clean. `pnpm audit --prod`
  unchanged (1 moderate, esbuild dev server via drizzle-kit, not used at runtime). No new issues, PR comments or
  answers from Fathi since the last run. Clone came back shallow again; unshallowed first.
- Next step 4 (text typed during a long save): Customers detail notes and Admin Content already keep typed text
  (reloadCustomerForm, draftAfterSave). Admin Users has no free text save (role and status buttons only). Two real
  gaps found: Comments "Add" reset the form from the copy it sent, wiping a next comment typed during the request
  and putting back a platform picked meanwhile; Account "Change password" emptied both fields on success, so a new
  password edited during the request vanished and the page did not say which password was set.

### Fixed and merged (merge commit, code only)
- PR #99 `agent/20261214-comments-add-keeps-typing`: new clearSent helper (client/src/lib/keepTyped.ts) empties only
  fields still holding what was sent; Comments note adds "The text typed during Add is not added yet." when text was
  kept. test/comments-add-keeps-typing.test.ts (4 tests). Browser check (Playwright, built site, API mocked, 375px):
  one POST despite a second press, typed text kept, plain Add empties both fields, no sideways scroll, no outside
  requests. CI passed. Merged as e527f14.
- PR #100 `agent/20261214-password-change-typing`: Change password uses clearSent; request body unchanged; note says
  "Password changed to the one entered when you pressed Change..." when a field was edited meanwhile.
  test/password-change-typing.test.ts (3 tests). Same mocked browser check passed. CI passed. Merged as 42a1e82.
- On main 42a1e82: lint 0 problems, type check, build and 346 unit tests pass.

### Verified live
- No new production deployment (Vercel project "eqence" latest is still 58bb7ba, 2026-11-22), so nothing merged is
  live. www.eqence.com /, /pricing, /faq, /app answer 200; api.eqence.com /health ok with db up. Nothing to revert.

### Open pull requests
- #43 `agent/20261202-judgeme-connect-error` (API): merges cleanly with 42a1e82's parent e527f14. Waiting on Needs
  Fathi 13.
- #66 `agent/20261206-billing-errors-focus` (checkout page, display only): merges cleanly. Waiting on Needs Fathi 10.
- #83 `agent/20261208-server-copy` (draft, API and assistant copy): merges cleanly. Held for the server deploy, see
  Needs Fathi 13.
- Branch feat/outreach-unsubscribe has no PR (see Needs Fathi 8).

### Needs Fathi
1. Please confirm which commit the API and worker on the server (api.eqence.com) are running. PRs #4, #7, #17, #23,
   #25, #41, #95 (API) and #10, #12, #13, #41 (worker) need a server deploy if they are not there yet. The agent does not
   deploy to the server.
2. www.eqence.com runs 58bb7ba (your Nov 22 Vercel deploy of fix/function-and-tap). Vercel has not created any
   deployment for pushes to main since then, so the Git trigger is not firing. In the Vercel project "eqence": check
   Settings > Git (connected repository after the rename to Smarthinkerz/Smarthinkerz-Eqence, Ignored Build Step) and
   redeploy main (now 42a1e82). Until then PRs #2 to #42, #44 to #65 and #67 to #100 (web parts) are not live: the
   live site still sends visitor IPs to ipapi.co and Google (not listed in the privacy policy), the unprotected
   www.eqence.com/api/waitlist mail endpoint is reachable, and a double press of Draft a reply can use two AI replies.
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
15. Done: GitHub Actions runs again. CI ran all 18 steps and passed for 477a895, 05bd90b and PR #97 (first runs since the
   billing lock). Thank you.
16. Billing page buttons were not changed in the double press audit because they touch checkout. Say if the agent may
   apply the same "stay busy until done" guard there (display and button state only, no price or webhook change).
17. Optional, API (needs a server deploy): the draft endpoint accepts a second draft for an interaction that already
   has an open draft, and each one counts as a billable AI action. PR #92 stops the double press in the web app; a
   server side refusal would also cover two open tabs. Say if you want a PR for it.
18. Done: PR #95 (dependency security patch: hono, @hono/node-server, better-auth) merged this run as 477a895.
   It reaches the API only with the next server deploy of api.eqence.com (Needs Fathi 1).

### Next steps for the next run
1. Check the Vercel project "eqence" for a build of 42a1e82 or later; if live, verify the public pages, Arabic and
   Japanese, the language menu, the phone Menu button, no request to ipapi.co, translate.googleapis.com or Google
   Fonts, /api/waitlist answering 404, /app loading its chunk, Inbox, Comments, Customers, Brand voice, Account and
   Admin pages, the app at 375px with no sideways scroll. Revert at once if broken.
2. Keep #43, #66 and #83 mergeable with main (unshallow the clone first); rerun `pnpm audit --prod` and patch any new
   runtime advisory.
3. Wait for the "CI / check" result on every PR before merging, as well as the local check.
4. Typed text audit is now complete for Inbox, Sequences, Connections, Brand voice, Customers, Comments, Account,
   Admin Content, Admin Users and Admin Blog. Next audit theme: the sign in, sign up and reset password screens
   with the API mocked (wrong password, expired link, network failure, two factor code) for clear errors, focus and
   no double submit; then a fresh look at the public pages' copy against what the app does today (no claims beyond
   the product).
5. Admin Blog editor: the AI draft box is replaced by a new AI result even if edited during the request; low impact,
   note only unless Fathi reports it.
6. If Fathi answered Needs Fathi 7, 8, 10, 11, 13, 16 or 17, act on it.
