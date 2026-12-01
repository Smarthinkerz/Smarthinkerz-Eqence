# Eqence agent status

## Current run
Started 2026-12-01 14:36 Muscat (UTC+4). Status: IN PROGRESS.

## Last run
Started 2026-12-01 08:37 Muscat (UTC+4), finished 2026-12-01 09:22 Muscat. Status: FINISHED.

### Audited
- main cd3adea: pnpm install, lint, type check, build, worker build, API build, 118 unit tests and 96 integration
  tests (local throwaway Postgres 16, outside services stubbed) all clean. No open PRs, no new comments or issues
  from Fathi (Needs Fathi 7 and 10 still unanswered).
- Public copy against the code (previous next step 5): home, FAQ, pricing and llms.txt claims checked (six hour
  re-sync, minus 0.4 alert with one email, banned phrase refusal, token kept in the vault and deleted on disconnect,
  monthly allowance counting only AI drafts, drafts never posted without approval). All match. No dash characters
  in customer copy.
- Privacy: the live privacy policy names only Vercel, Resend and Anthropic, but the site sent every first visitor's
  IP address to ipapi.co, sent all page text to an unofficial Google Translate endpoint when one of 15 extra menu
  languages was picked (about 150 requests at once, unreviewed machine translated pricing), and loaded Lato from
  Google Fonts on every page (fixed, PRs #31 and #32).
- Translations: Arabic lacks "How it works" (nav, footer, home) and the waitlist page; Japanese lacks the About,
  Contact, Demo and waitlist pages. Those show in English. Not fixed yet (next step 3).
- client/src/components/Map.tsx is dead code (imported nowhere; references a VITE_FRONTEND_FORGE_API_KEY variable).

### Fixed and merged (merge commits, code only, CI green on each)
- PR #31 `agent/20261201-no-outside-lang-calls`: first language now comes from the browser language list (Arabic,
  Japanese or English, so Gulf visitors get Arabic automatically); menu offers the three hand-written languages; no
  ipapi.co or Google Translate request. New client/src/lib/language.ts and language.test.ts (5 tests, 2 fail without
  the fix). Browser checked with ar-OM, ja-JP, es-ES. Merged as d459c6d.
- PR #32 `agent/20261201-self-host-fonts`: Lato served from the site via @fontsource/lato 5.3.0 (OFL); Google Fonts
  links and remote @font-face rules removed. New test/self-hosted-fonts.test.ts (fails without the fix). Browser
  checked: font loads locally, no font provider contacted. Merged as f96d54a.
- After the merges, main f96d54a: lint, check, build, 125 unit tests and 96 integration tests pass; the built site
  contains no ipapi, Google Translate or Google Fonts reference.

### Verified live
- Vercel project `eqence` production is still 58bb7ba (created by Fathi). No deployment was created for the agent
  merges. www.eqence.com /, /pricing, /faq, /app 200; api.eqence.com /health ok with db up. Nothing to revert.

### Open pull requests
- None. Branch feat/outreach-unsubscribe has no PR (see Needs Fathi 8).

### Needs Fathi
1. Please confirm which commit the API and worker on the server (api.eqence.com) are running. PRs #4, #7, #17, #23,
   #25 (API) and #10, #12, #13 (worker) need a server deploy if they are not there yet. The agent does not deploy to
   the server.
2. Vercel does not build agent pushes to main. Redeploy main (now f96d54a) in the Vercel dashboard, or check the
   project's Git settings so commits from the agent build. Until then PRs #2, #6, #9, #14, #15, #16, #18, #20, #21,
   #22, #24, #26, #27, #29, #30, #31 and #32 are not live, and the live site still sends visitor IPs to ipapi.co
   and Google.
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
   "Loading..." with no message; it also says "AI-drafted". Both fixes are display only, but the page is checkout, so
   the agent will open a PR and leave it unmerged unless you say it may merge.
11. PR #31 removed the 15 machine translated menu languages (Spanish, French, German and others). If you want more
   languages, they need reviewed text in I18nContext.tsx (or a translation provider named in the privacy policy).
   The privacy policy itself (admin, Legal pages) needs no change after PRs #31 and #32 are deployed.

### Next steps for the next run
1. Check Vercel for a build of f96d54a or later; if live, verify the public pages, Arabic for an Arabic browser, the
   three item language menu, no request to ipapi.co, translate.googleapis.com or Google Fonts, the skip link, no
   data-loc, /app loading its chunk, and the plan cards. Revert at once if anything breaks.
2. If Fathi answered Needs Fathi 7, 10 or 11, act on it (10: open the Billing PR; merge only with his go).
3. Translations: add Arabic "howit.title" and the Arabic waitlist strings, and Japanese about, contact, demo and
   waitlist strings, with a test that every key used by a public page exists in en, ar and ja. Keep the wording to
   what the English says; no new claims.
4. Delete the dead client/src/components/Map.tsx (and any now unused Google Maps types) in a small cleanup PR.
5. Keyboard pass in the app: dialogs (two factor setup, admin login, confirm prompts) trap and return focus, Escape
   closes them, focus is visible on every control (Playwright plus axe-core in a scratch folder, API mocked).

## Previous run
Started 2026-12-01 02:36 Muscat (UTC+4), finished 2026-12-01 02:47 Muscat. Status: FINISHED.

### Audited
- main 65507ff: pnpm install, lint, type check, build, worker build, API build, 112 unit tests and 96 integration
  tests (local throwaway Postgres 16, outside services stubbed) all clean. No open PRs, no new comments or issues
  from Fathi (Needs Fathi 7 and 10 still unanswered).
- Accessibility inside the signed in app (previous next step 3): axe (WCAG 2 A and AA plus best practice) over the
  built app with the API mocked and every outside request blocked, 18 routes (Inbox, Comments, Leads, Customers and
  a customer, Connections, Brand voice, Auto-DM, Billing, Account, every admin page, blog editor). Found: no h1 on
  Inbox, Comments (the form title was the h1), Leads, admin Security and Site content; heading levels skipped on
  review cards; empty action column headers in three tables; light gray text failing AA contrast; blog cover and
  site content image uploads with no name; app nav had no label or current page marker (fixed, PR #30). Billing:
  audit only, no violations.
- Security: the production build tagged every element with data-loc="client/src/...:line" (dev editor plugin),
  publishing the source layout on every page (fixed, PR #29).

### Fixed and merged (merge commits, code only, CI green on each)
- PR #29 `agent/20261201-no-source-paths`: jsx-loc plugin now runs on the dev server only; no data-loc left in the
  built site. New test/build-config.test.ts (fails without the fix). Merged as 8b7fb8e.
- PR #30 `agent/20261201-app-a11y`: screen reader only h1 on the five pages, card titles h3 to h2, "Actions" header
  text, text-gray-400 to text-gray-500 on app pages, aria-label on both image uploads, nav aria-label="App" and
  aria-current. No visual change except slightly darker gray text. axe after: 0 violations on 18 routes. New
  client/src/components/appA11y.test.ts (5 tests, fails without the fix). Billing.tsx untouched. Merged as cd3adea.
- After the merges, main cd3adea: lint, check, build, worker build, 118 unit tests and 96 integration tests pass.

### Verified live
- Vercel project `eqence` production is still 58bb7ba (created by Fathi). No deployment was created for the agent
  merges. www.eqence.com /, /pricing, /app 200; api.eqence.com /health ok with db up. Nothing to revert.

### Open pull requests
- None. Branch feat/outreach-unsubscribe has no PR (see Needs Fathi 8).

### Needs Fathi
1. Please confirm which commit the API and worker on the server (api.eqence.com) are running. PRs #4, #7, #17, #23,
   #25 (API) and #10, #12, #13 (worker) need a server deploy if they are not there yet. The agent does not deploy to
   the server.
2. Vercel does not build agent pushes to main. Redeploy main (now cd3adea) in the Vercel dashboard, or check the
   project's Git settings so commits from the agent build. Until then PRs #2, #6, #9, #14, #15, #16, #18, #20, #21,
   #22, #24, #26, #27, #29 and #30 are not live.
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
   "Loading..." with no message; it also says "AI-drafted". Both fixes are display only, but the page is checkout, so
   the agent will open a PR and leave it unmerged unless you say it may merge.

### Next steps for the next run
1. Check Vercel for a build of cd3adea or later; if live, verify the public pages, the skip link, no data-loc in the
   live HTML, /app loading its chunk, and the plan cards. Revert at once if anything breaks.
2. If Fathi answered Needs Fathi 7 or 10, act on it (10: open the Billing PR; merge only with his go).
3. Keyboard pass in the app: dialogs (two factor setup, admin login, confirm prompts) trap and return focus, Escape
   closes them, focus is visible on every control; the axe script used this run is easy to rebuild (Playwright plus
   axe-core from npm in a scratch folder, API mocked with page.route, outside requests aborted).
4. Consider a CI accessibility check over the prerendered public pages and mocked app pages if Chromium installs in
   CI within the time limit.
5. Review the public pages' copy for claims against what the product does today (FAQ, home, llms.txt), and the
   Arabic and Japanese strings for the same.

