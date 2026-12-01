# Eqence agent status

## Current run
Started 2026-12-01 20:36 Muscat (UTC+4). Status: IN PROGRESS.

## Last run
Started 2026-12-01 14:36 Muscat (UTC+4), finished 2026-12-01 14:52 Muscat. Status: FINISHED.

### Audited
- main f96d54a: pnpm install, lint, type check, build, worker build, API build, 125 unit tests and 96 integration
  tests (local throwaway Postgres 16, outside services stubbed) all clean. No open PRs, no new comments or issues
  from Fathi (Needs Fathi 7, 10 and 11 still unanswered). Branches fix/videos-wait-for-setting and merge/engine are
  Fathi's October work, already contained in main.
- Translations (previous next step 3): compared the text keys every public page uses against en, ar and ja. Arabic
  lacked "How it works"; Japanese lacked About, Contact, Demo and their nav links (fixed, PR #33).
- Dead code (previous next step 4): Map.tsx, plus Waitlist.tsx (not routed; /waitlist redirects to sign up) and
  ManusDialog.tsx (template leftover) were imported nowhere (removed, PR #34).
- Broken behavior: ErrorBoundary.tsx was never mounted, so any render error or an app chunk that fails to load (a tab
  left open across a release) left a blank page; the unused boundary also printed the stack trace (fixed, PR #35).

### Fixed and merged (merge commits, code only, CI green on each)
- PR #33 `agent/20261201-ar-ja-strings`: Arabic howit.title; Japanese about, contact, demo text and nav links, worded
  as the English. New client/src/lib/translations.test.ts (every public page key exists in en, ar, ja; no dash
  characters in ar and ja copy; fails without the fix). Browser checked with ar-OM and ja-JP. Merged as c4f764f.
- PR #34 `agent/20261201-dead-code`: removed Map.tsx, Waitlist.tsx with its waitlist.* keys, ManusDialog.tsx and the
  @types/google.maps dev dependency. No visible change. Merged as de96a49.
- PR #35 `agent/20261201-error-screen`: ErrorBoundary wraps every route; short en/ar/ja message with a reload button
  and the support email; no error details on screen. New errorBoundary.test.ts and test/no-unused-ui-files.test.ts
  (both fail without the fix). Browser checked: with the app chunk answering 404, /app shows the error screen in
  English and Arabic; home renders normally. Merged as 5ea3bfa.
- After the merges, main 5ea3bfa: lint, check, build, worker build, 135 unit tests and 96 integration tests pass.

### Verified live
- Vercel project `eqence` production is still 58bb7ba (created by Fathi); no deployment since. www.eqence.com /,
  /pricing, /faq, /app load with status 200 in a real browser (curl gets Vercel's bot checkpoint, which is expected);
  api.eqence.com /health ok with db up. Nothing to revert.

### Open pull requests
- None. Branch feat/outreach-unsubscribe has no PR (see Needs Fathi 8).

### Needs Fathi
1. Please confirm which commit the API and worker on the server (api.eqence.com) are running. PRs #4, #7, #17, #23,
   #25 (API) and #10, #12, #13 (worker) need a server deploy if they are not there yet. The agent does not deploy to
   the server.
2. Vercel does not build agent pushes to main. Redeploy main (now 5ea3bfa) in the Vercel dashboard, or check the
   project's Git settings so commits from the agent build. Until then PRs #2, #6, #9, #14, #15, #16, #18, #20, #21,
   #22, #24, #26, #27, #29 to #35 are not live, and the live site still sends visitor IPs to ipapi.co and Google.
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
11. PR #31 removed the 15 machine translated menu languages. If you want more languages, they need reviewed text in
   I18nContext.tsx (or a translation provider named in the privacy policy).
12. PR #34 removed the unrouted waitlist page (/waitlist already sent visitors to sign up). The API may still have a
   /api/waitlist route; say if you want it kept, or removed in a later API PR (that would need a server deploy).

### Next steps for the next run
1. Check Vercel for a build of 5ea3bfa or later; if live, verify the public pages, Arabic for an Arabic browser and
   Japanese About/Contact/Demo for a Japanese one, the three item language menu, no request to ipapi.co,
   translate.googleapis.com or Google Fonts, the skip link, no data-loc, /app loading its chunk, and the plan cards.
   Revert at once if anything breaks.
2. If Fathi answered Needs Fathi 7, 10, 11 or 12, act on it (10: open the Billing PR; merge only with his go).
3. Keyboard pass in the app: dialogs (two factor setup, admin login, confirm prompts) trap and return focus, Escape
   closes them, focus is visible on every control (Playwright plus axe-core in a scratch folder, API mocked).
4. Check the API for a /api/waitlist route and any other routes the client no longer calls; list them (no removal
   without Fathi, since it needs a server deploy).
5. Look for other unmounted or unused code on the server side (apps/api, apps/worker, packages) the same way the
   new UI guard test does, and for unused dependencies in package.json.

## Previous run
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

