# Eqence agent status

## Current run
Started 2026-12-03 20:36 Muscat (UTC+4). Status: IN PROGRESS.

## Last run
Started 2026-12-03 14:37 Muscat (UTC+4), finished 2026-12-03 15:05 Muscat. Status: FINISHED.

### Audited
- main eaf01b7: pnpm install, lint, type check, build, 144 unit tests and 96 integration tests (local throwaway
  Postgres 16, outside services stubbed) all clean. No new issues, PR comments or answers from Fathi (Needs Fathi 7, 8,
  10, 11, 13 still open).
- Public site at phone width (previous next step 3): home, pricing, FAQ, about, contact, demo, blog, privacy and terms
  at 375px in English and Arabic (right to left), built site, API stubbed. No sideways scroll and no clipped text. But
  below 768px the bar showed only Blog (a 20px tall link), the language menu and Get started: Features, How it works,
  Pricing and FAQ had no way in from the bar, and phones had no Sign in link except in the footer (fixed, PR #46).
  Footer links are 20px tall but spaced 28px apart, which meets the 24px target size spacing rule.
- Admin area (previous next step 4): Tab through dashboard, content, blog list, blog editor, users, audit, security
  and system on the built app, API mocked with sample rows; 292 stops, every one shows an outline or ring (the three
  Markdown editor text areas ring their frame). With every admin request answering 500, each page shows its error
  with Try again instead of "Loading...". Nothing to fix.

### Fixed and merged (merge commits, code only, CI green)
- PR #46 `agent/20261203-phone-site-menu`: client/src/components/SiteNav.tsx gets a 40px Menu button below md
  (aria-expanded, aria-controls, label in English, Arabic and Japanese) opening a panel with Features, How it works,
  Pricing, Blog, FAQ and, on phones, Sign in (48px rows). Closes on navigation and on Escape (focus back to the
  button). New test/site-nav-menu.test.ts (fails on the old code). Browser checked at 375px in en, ar and ja, at 700px
  and at 1024px (button hidden): no sideways scroll, no outside requests. Merged as 4cd7d28.
- After the merge, main 4cd7d28: lint, check, build, 148 unit tests and 96 integration tests pass locally.

### Verified live
- Vercel project `eqence` production is still 58bb7ba (created by Fathi); no deployment of agent commits.
  www.eqence.com /, /pricing, /faq, /app answer 200; api.eqence.com /health ok with db up. Nothing to revert.

### Open pull requests
- #43 `agent/20261202-judgeme-connect-error` (API, clearer Judge.me connect errors): still mergeable and clean against
  main 4cd7d28. Waiting on Needs Fathi 13.
- Branch feat/outreach-unsubscribe has no PR (see Needs Fathi 8).

### Needs Fathi
1. Please confirm which commit the API and worker on the server (api.eqence.com) are running. PRs #4, #7, #17, #23,
   #25, #41 (API) and #10, #12, #13, #41 (worker) need a server deploy if they are not there yet. The agent does not
   deploy to the server.
2. Vercel does not build agent pushes to main. Redeploy main (now 4cd7d28) in the Vercel dashboard, or check the
   project's Git settings so commits from the agent build. Until then PRs #2, #6, #9, #14, #15, #16, #18, #20, #21,
   #22, #24, #26, #27, #29 to #42 and #44 to #46 are not live: the live site still sends visitor IPs to ipapi.co and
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
1. Check Vercel for a build of 4cd7d28 or later; if live, verify the public pages, Arabic and Japanese, the three item
   language menu, the phone Menu button, no request to ipapi.co, translate.googleapis.com or Google Fonts,
   /api/waitlist answering 404, the assistant returning focus on close, /app loading its chunk, the plan cards, app
   error text, chat widget errors in Arabic, the field focus ring and the two row app menu. Revert at once if anything
   breaks.
2. If Fathi answered Needs Fathi 7, 8, 10, 11 or 13, act on it (10: open the Billing PR; merge only with his go).
3. Signed in app at phone width (375px): Inbox, Connections, Brand voice, Comments, Leads, Customers, Sequences and
   Account, API mocked: sideways scroll, clipped tables, tap targets under 24px.
4. Public site keyboard pass with the new Menu: Tab order, focus visible on the panel links, Arabic right to left.
5. Keep PR #43 rebased on main if main moves under it.

## Previous run
Started 2026-12-03 08:36 Muscat (UTC+4), finished 2026-12-03 08:45 Muscat. Status: FINISHED.

### Audited
- main ff5174b: pnpm install, lint, type check, build, 142 unit tests and 96 integration tests (local throwaway
  Postgres 16, outside services stubbed) all clean. No new issues, PR comments or answers from Fathi (Needs Fathi 7, 8,
  10, 11, 13 still open). Branches fix/videos-wait-for-setting and merge/engine are old work already in main.
- App top menu at medium widths (previous next step 3): confirmed the menu shared one row with brand, email and
  Sign out, scrolled sideways and hid items (fixed, PR #45).
- Focus pass on Comments, Leads, Customers, Auto-DM (Sequences) and Account (previous next step 4): Tab through each
  on the built app, API mocked; 64 stops in all, every one shows an outline or ring. Nothing to fix.

### Fixed and merged (merge commits, code only, CI green)
- PR #45 `agent/20261203-app-nav-rows`: client/src/pages/app/AppShell.tsx puts brand, email and Sign out on the top
  row and the menu on its own wrapping row. New test/app-nav-layout.test.ts (fails on the old code). Browser checked
  at 375, 768, 900, 1024 and 1280px: no item clipped, no sideways page scroll, no outside requests. Merged as eaf01b7.
- After the merge, main eaf01b7: lint, check, build, 144 unit tests and 96 integration tests pass locally.

### Verified live
- Vercel project `eqence` production is still 58bb7ba (created by Fathi); no deployment of agent commits.
  www.eqence.com /, /pricing, /faq, /app answer 200; api.eqence.com /health ok with db up. Nothing to revert.

### Open pull requests
- #43 `agent/20261202-judgeme-connect-error` (API, clearer Judge.me connect errors): still mergeable and clean against
  main eaf01b7. Waiting on Needs Fathi 13.
- Branch feat/outreach-unsubscribe has no PR (see Needs Fathi 8).

### Needs Fathi
1. Please confirm which commit the API and worker on the server (api.eqence.com) are running. PRs #4, #7, #17, #23,
   #25, #41 (API) and #10, #12, #13, #41 (worker) need a server deploy if they are not there yet. The agent does not
   deploy to the server.
2. Vercel does not build agent pushes to main. Redeploy main (now eaf01b7) in the Vercel dashboard, or check the
   project's Git settings so commits from the agent build. Until then PRs #2, #6, #9, #14, #15, #16, #18, #20, #21,
   #22, #24, #26, #27, #29 to #42, #44 and #45 are not live: the live site still sends visitor IPs to ipapi.co and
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
1. Check Vercel for a build of eaf01b7 or later; if live, verify the public pages, Arabic and Japanese, the three item
   language menu, no request to ipapi.co, translate.googleapis.com or Google Fonts, /api/waitlist answering 404, the
   assistant returning focus on close, /app loading its chunk, the plan cards, app error text, chat widget errors in
   Arabic, the field focus ring and the two row app menu. Revert at once if anything breaks.
2. If Fathi answered Needs Fathi 7, 8, 10, 11 or 13, act on it (10: open the Billing PR; merge only with his go).
3. Public site at phone width (375px): check the home, pricing, FAQ, about, contact and demo pages for clipped text,
   sideways scroll and tap targets under 24px, in English and Arabic (right to left).
4. Admin area (client/src/pages/app/admin*): focus pass and load error check like the app pages, API mocked.
5. Keep PR #43 rebased on main if main moves under it.
