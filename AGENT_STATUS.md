# Eqence agent status

## Current run
Started 2026-12-04 08:36 Muscat (UTC+4). Status: IN PROGRESS.

## Last run
Started 2026-12-04 02:36 Muscat (UTC+4), finished 2026-12-04 02:55 Muscat. Status: FINISHED.

### Audited
- main 68ebd1c: pnpm install, lint, type check, build, 151 unit tests and 96 integration tests (local throwaway
  Postgres 16, outside services stubbed) all clean. No new issues, PR comments or answers from Fathi (Needs Fathi 7, 8,
  10, 11, 13 still open).
- Public pages at 320px (previous next step 4): home, pricing, FAQ, about, contact, demo, blog, blog post, privacy and
  terms in English, Arabic (right to left) and Japanese, built site, API stubbed. No sideways scroll and no clipped text.
  Found: the home page video Pause/Play buttons and the hero region had English only accessible names on the Arabic and
  Japanese pages (fixed, PR #48).
- Signed in app keyboard pass at 375px (previous next step 3): Inbox, Leads, Customers (list and detail), Auto-DM and
  Account on the built app, API mocked. Every tab stop shows a ring. Found: focus fell to the page body after Approve,
  Discard and Draft in Inbox and Comments, and after New sequence, Cancel, Save, Remove message and Delete in Auto-DM
  (fixed, PR #49); the Leads Stage menu stayed mostly past the right edge of the sideways table when focused
  (fixed, PR #50).

### Fixed and merged (merge commits, code only, CI green)
- PR #48 `agent/20261204-home-video-labels`: Home.tsx video buttons and hero region use t() with five new keys in
  English, Japanese and Arabic; duplicate screen reader span removed. New test/home-video-labels.test.ts (fails on the
  old code). Browser checked at 320px in en, ar, ja. Merged as b1fed0b.
- PR #49 `agent/20261204-app-focus-return`: new client/src/lib/focus.ts; ReviewCard keeps focus on the card (main
  region if the refresh drops it); Sequences focuses the form heading on open, the opener or New sequence or the page
  heading on close, the previous message after Remove; app main gets tabIndex -1; Inbox filter buttons get
  aria-pressed. New test/app-focus-return.test.ts (fails on the old code). Merged as dffb758.
- PR #50 `agent/20261204-table-focus-reveal`: new client/src/lib/revealOnFocus.ts on all five sideways scrolling
  tables (Leads, Customers, AdminUsers, AdminOps x2). Stage menu now 264..358px inside the 359px edge (was 356..450).
  New test/table-focus-reveal.test.ts (fails on the old code). Merged as 01b8469.
- After the merges, main 01b8469: lint, check, build, 163 unit tests and 96 integration tests pass locally; CI on
  01b8469 green.

### Verified live
- Vercel project `eqence` production is still 58bb7ba (created by Fathi); no deployment of agent commits.
  www.eqence.com /, /pricing, /faq, /app answer 200; api.eqence.com /health ok with db up. Nothing to revert.

### Open pull requests
- #43 `agent/20261202-judgeme-connect-error` (API, clearer Judge.me connect errors): still mergeable and clean against
  main 01b8469 (16 commits behind, no conflicts). Waiting on Needs Fathi 13.
- Branch feat/outreach-unsubscribe has no PR (see Needs Fathi 8).

### Needs Fathi
1. Please confirm which commit the API and worker on the server (api.eqence.com) are running. PRs #4, #7, #17, #23,
   #25, #41 (API) and #10, #12, #13, #41 (worker) need a server deploy if they are not there yet. The agent does not
   deploy to the server.
2. Vercel does not build agent pushes to main. Redeploy main (now 01b8469) in the Vercel dashboard, or check the
   project's Git settings so commits from the agent build. Until then PRs #2, #6, #9, #14, #15, #16, #18, #20, #21,
   #22, #24, #26, #27, #29 to #42 and #44 to #50 are not live: the live site still sends visitor IPs to ipapi.co and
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
   "Loading..." with no message; it says "AI-drafted"; and a failed checkout shows err.message directly (the only
   app page not using errorText). All display only, but the page is checkout, so the agent will open a PR and leave it
   unmerged unless you say it may merge.
11. PR #31 removed the 15 machine translated menu languages. If you want more languages, they need reviewed text in
   I18nContext.tsx (or a translation provider named in the privacy policy).
12. After the Vercel redeploy, the RESEND_API variable in the Vercel project is no longer used by any code and can be
   deleted there (the API server uses its own RESEND_API_KEY).
13. PR #43 (clearer Judge.me connect errors, API only): review and merge it, then include it in the next server deploy
   of api.eqence.com. Or say the agent may merge API only PRs that wait for your next server deploy.
14. Optional: a native Arabic and Japanese speaker could review the five new screen reader labels from PR #48
   (home.hero_region, home.video.*) in client/src/contexts/I18nContext.tsx.

### Next steps for the next run
1. Check Vercel for a build of 01b8469 or later; if live, verify the public pages, Arabic and Japanese, the three item
   language menu, the phone Menu button, the translated video button labels, no request to ipapi.co,
   translate.googleapis.com or Google Fonts, /api/waitlist answering 404, /app loading its chunk, the plan cards, app
   error text and the app at 375px with no sideways scroll. Revert at once if anything breaks.
2. If Fathi answered Needs Fathi 7, 8, 10, 11 or 13, act on it (10: open the Billing PR; merge only with his go).
3. Keyboard pass on the rest of the app at 375px with the API mocked: Account (sessions, export, delete dialogs: the
   mocked pass reached only 4 stops, recheck with realistic session data), Connections (connect and remove a store),
   Brand voice (save), Comments (add by hand, Remove), Customer detail notes and stage; check focus after each action.
4. Screen reader names in the app: icon only buttons, status messages announced (role=status) after save actions, and
   form errors tied to fields (aria-describedby) on Sign in, Reset password, Brand voice and Auto-DM.
5. Keep PR #43 rebased on main if it stops merging cleanly.

## Previous run
Started 2026-12-03 20:36 Muscat (UTC+4), finished 2026-12-03 20:50 Muscat. Status: FINISHED.

### Audited
- main 4cd7d28: pnpm install, lint, type check, build, 148 unit tests and 96 integration tests (local throwaway
  Postgres 16, outside services stubbed) all clean. No new issues, PR comments or answers from Fathi (Needs Fathi 7, 8,
  10, 11, 13 still open).
- Signed in app at phone width (previous next step 3): Inbox, Connections, Brand voice, Comments, Leads, Customers (list
  and one customer), Auto-DM, Account, Billing and admin users, audit and system on the built app, API mocked with
  sample rows and long names, at 320px and 375px (English) and 375px (Arabic). Found sideways scroll on Leads (page
  573px wide: the hidden "Actions" table heading escaped the table scroll box), Inbox and Comments (long unbroken
  words in titles did not wrap) and Account (details column could not shrink below a long email). Fixed, PR #47.
  Small targets: Sign out (49x20) and the table "Open" links (29x15) are under 24px but have no neighbor within 24px,
  so they meet the target size spacing rule; author names are inline text links (exempt).
- Public site keyboard pass with the phone Menu (previous next step 4), 375px, English and Arabic (right to left):
  Skip to content, Eqence, Menu; Enter opens it (aria-expanded true); Tab goes through language, Get started,
  Features, How it works, Pricing, Blog, FAQ, Sign in (48px rows), every stop shows a focus ring, none off screen;
  Escape closes and returns focus to Menu. Nothing to fix.

### Fixed and merged (merge commits, code only, CI green)
- PR #47 `agent/20261203-app-phone-overflow`: table scroll boxes in Leads, Customers, AdminUsers and AdminOps get
  `relative`; message cards (Inbox.tsx ReviewCard, also used by Comments) get `wrap-anywhere`; Account details list
  uses `minmax(0,1fr)` and wraps. New test/app-phone-overflow.test.ts (fails on the old code). Browser rechecked:
  every page is exactly screen width at 320 and 375px, no outside requests. Merged as 68ebd1c.
- After the merge, main 68ebd1c: lint, check, build, 151 unit tests and 96 integration tests pass locally.

### Verified live
- Vercel project `eqence` production is still 58bb7ba (created by Fathi); no deployment of agent commits.
  www.eqence.com /, /pricing, /faq, /app answer 200; api.eqence.com /health ok with db up. Nothing to revert.

### Open pull requests
- #43 `agent/20261202-judgeme-connect-error` (API, clearer Judge.me connect errors): still mergeable and clean against
  main 68ebd1c (10 commits behind, no conflicts). Waiting on Needs Fathi 13.
- Branch feat/outreach-unsubscribe has no PR (see Needs Fathi 8).

### Needs Fathi
1. Please confirm which commit the API and worker on the server (api.eqence.com) are running. PRs #4, #7, #17, #23,
   #25, #41 (API) and #10, #12, #13, #41 (worker) need a server deploy if they are not there yet. The agent does not
   deploy to the server.
2. Vercel does not build agent pushes to main. Redeploy main (now 68ebd1c) in the Vercel dashboard, or check the
   project's Git settings so commits from the agent build. Until then PRs #2, #6, #9, #14, #15, #16, #18, #20, #21,
   #22, #24, #26, #27, #29 to #42 and #44 to #47 are not live: the live site still sends visitor IPs to ipapi.co and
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
   "Loading..." with no message; it says "AI-drafted"; and a failed checkout shows err.message directly (the only
   app page not using errorText). All display only, but the page is checkout, so the agent will open a PR and leave it
   unmerged unless you say it may merge.
11. PR #31 removed the 15 machine translated menu languages. If you want more languages, they need reviewed text in
   I18nContext.tsx (or a translation provider named in the privacy policy).
12. After the Vercel redeploy, the RESEND_API variable in the Vercel project is no longer used by any code and can be
   deleted there (the API server uses its own RESEND_API_KEY).
13. PR #43 (clearer Judge.me connect errors, API only): review and merge it, then include it in the next server deploy
   of api.eqence.com. Or say the agent may merge API only PRs that wait for your next server deploy.

### Next steps for the next run
1. Check Vercel for a build of 68ebd1c or later; if live, verify the public pages, Arabic and Japanese, the three item
   language menu, the phone Menu button, no request to ipapi.co, translate.googleapis.com or Google Fonts,
   /api/waitlist answering 404, /app loading its chunk, the plan cards, app error text and the app at 375px with no
   sideways scroll. Revert at once if anything breaks.
2. If Fathi answered Needs Fathi 7, 8, 10, 11 or 13, act on it (10: open the Billing PR; merge only with his go).
3. Signed in app keyboard pass at 375px: the two row app menu, Inbox approve and discard, Leads stage select, Customer
   detail, Auto-DM editor; check focus order and that dialogs or panels return focus.
4. Public pages at 320px (smallest common phone) in English, Arabic and Japanese: home, pricing, FAQ, blog post,
   privacy, terms; sideways scroll and clipped text (the app passed at 320px this run).
5. Keep PR #43 rebased on main if it stops merging cleanly.
