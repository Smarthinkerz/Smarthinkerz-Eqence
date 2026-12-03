# Eqence agent status

## Current run
Started 2026-12-03 08:36 Muscat (UTC+4). Status: IN PROGRESS.

## Last run
Started 2026-12-02 14:37 Muscat (UTC+4), finished 2026-12-02 14:50 Muscat. Status: FINISHED.

### Audited
- main 808e16d: pnpm install, lint, type check, build, API and worker builds, 139 unit tests and 96 integration tests
  (local throwaway Postgres 16, outside services stubbed) all clean. No open PRs, no new issues or comments from
  Fathi (Needs Fathi 7, 8, 10, 11 still unanswered).
- Public chat widgets (previous next step 4): SiteChat and DemoChat showed err.message directly, so the Arabic and
  Japanese site showed English server text, and raw browser errors could appear (fixed, PR #42).
- Judge.me connect error (previous next step 5): every failure answered "Could not connect to Judge.me" (fix in PR #43,
  left open, see Needs Fathi 13).
- Visible focus pass (previous next step 3): Tab through Inbox (with the reply editor open), Connections and Brand voice
  on the built app, API mocked. Buttons and links all show a focus outline, but 7 text fields showed neither outline
  nor ring: across the app, fields used outline-none and marked focus only by a 1px red border (fixed, PR #44).
- Seen in passing: at about 900px wide the signed in app's top menu crowds ("B" for Billing, the email and "Sign out"
  wrap). Not fixed yet (next step 3).

### Fixed and merged (merge commits, code only, CI green on each)
- PR #42 `agent/20261202-chat-error-text`: new localizedErrorText in client/src/lib/errors.ts. English site keeps the
  API's messages (through errorText); Arabic and Japanese show the widget's own failure text, or new localized limit
  text on a 429. Tests in errors.test.ts and a new guard in no-raw-error-text.test.ts (fails on the old code). Browser
  checked on the built site, API mocked (429, 500, 502 in en, ar, ja): right text in each language, no outside
  requests. Merged as 6e86940.
- PR #44 `agent/20261202-field-focus-ring`: 18 field class strings in 17 files gain focus:ring-2
  focus:ring-[#C41E3A]/20 (the ring SignIn already used); the Markdown editor frame rings while its textarea has focus.
  New test/focus-visible.test.ts (fails on the old code). Browser pass after: every Tab stop on the three pages shows
  an outline or ring; screenshot checked. Merged as ff5174b.
- After the merges, main ff5174b: lint, check, build, 142 unit tests and 96 integration tests pass locally.

### Verified live
- Vercel project `eqence` production is still 58bb7ba (created by Fathi); no deployment since. www.eqence.com /,
  /pricing, /faq, /app answer 200; api.eqence.com /health ok with db up. Nothing to revert.

### Open pull requests
- #43 `agent/20261202-judgeme-connect-error` (API): connecting a Judge.me store now says either "Judge.me did not
  accept this shop domain and API token. Check both and try again." (401, 403, 404, no shop info), "Could not reach
  Judge.me just now. Please try again in a few minutes." (anything else), or the input problem. Unit test plus a
  journey integration assertion; CI green; 140 unit and 96 integration tests pass. Not merged: the agent's merge was
  refused because it only takes effect with a server deploy (Needs Fathi 13).
- Branch feat/outreach-unsubscribe has no PR (see Needs Fathi 8).

### Needs Fathi
1. Please confirm which commit the API and worker on the server (api.eqence.com) are running. PRs #4, #7, #17, #23,
   #25, #41 (API) and #10, #12, #13, #41 (worker) need a server deploy if they are not there yet. The agent does not
   deploy to the server.
2. Vercel does not build agent pushes to main. Redeploy main (now ff5174b) in the Vercel dashboard, or check the
   project's Git settings so commits from the agent build. Until then PRs #2, #6, #9, #14, #15, #16, #18, #20, #21,
   #22, #24, #26, #27, #29 to #42 and #44 are not live: the live site still sends visitor IPs to ipapi.co and Google,
   and the unprotected www.eqence.com/api/waitlist mail endpoint (PR #36) is still reachable. Still the most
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
1. Check Vercel for a build of ff5174b or later; if live, verify the public pages, Arabic and Japanese, the three item
   language menu, no request to ipapi.co, translate.googleapis.com or Google Fonts, /api/waitlist answering 404, the
   assistant returning focus on close, /app loading its chunk, the plan cards, an app error message reading as a
   sentence, chat widget errors in Arabic, and the field focus ring. Revert at once if anything breaks.
2. If Fathi answered Needs Fathi 7, 8, 10, 11 or 13, act on it (10: open the Billing PR; merge only with his go).
3. App top menu at medium widths (about 768 to 1024px): the nav in client/src/pages/app/AppShell.tsx crowds and wraps
   ("B", the email and "Sign out"); make it fit or collapse, with a Playwright screenshot check at 900px.
4. Focus pass on the remaining app pages (Comments, Leads, Customers, Sequences, Account) the same way; check that
   no button or link hides its focus outline.
5. Keep PR #43 rebased on main if main moves under it.

## Previous run
Started 2026-12-02 08:36 Muscat (UTC+4), finished 2026-12-02 08:46 Muscat. Status: FINISHED.

### Audited
- main bdff9af: pnpm install, lint, type check, build, API and worker builds, 135 unit tests and 96 integration tests
  (local throwaway Postgres 16, outside services stubbed) all clean. No open PRs, no new issues or comments from
  Fathi (Needs Fathi 7, 8, 10, 11 still unanswered). Branch merge/engine is old work already contained in main.
- Error text in the app (previous next step 5): the server never sends stack traces (unhandled errors answer
  "internal error"), and the Judge.me upstream text goes only into a `detail` field the app never shows. But most app
  pages printed err.message directly, so a server error showed "internal error" and any code or network failure
  would show raw JavaScript text ("Cannot read properties of undefined", "Failed to fetch"); errorText showed
  lowercase API texts as is (fixed, PR #40). Billing.tsx has the same pattern; left for Fathi (Needs Fathi 10).
- Status announcements (previous next step 3, part): every save, approve, connect and load error message in the app
  already uses role="status" or role="alert". Visible focus on each control still needs a browser pass.

### Fixed and merged (merge commits, code only, CI green on each)
- PR #40 `agent/20261202-error-text`: errorText shows only ApiError messages, as sentences; generic server texts
  and non API errors give the screen's own fallback. All app pages except Billing use it; CSV exports and blog upload
  throw ApiError. New test/no-raw-error-text.test.ts (fails on the old code) and more errors.test.ts cases. Browser
  checked on the built app with the API mocked: a 500 on Brand voice shows "Could not load your brand voice."
  (before: "internal error"); a 429 on connect shows "Too many connection attempts."; no outside requests.
  Merged as 3dec96a.
- PR #41 `agent/20261202-dead-code`: removed the unused connector registry (packages/connectors/src/index.ts) and
  MANUAL_CHANNELS (packages/core/src/crm.ts). No behavior change; API and worker bundles only (rides the next
  server deploy). The unused ContentLang type was kept (a type only, documents the language list). Merged as 808e16d.
- After the merges, main 808e16d: lint, check, build, API and worker builds, 139 unit tests and 96 integration
  tests pass locally.

### Verified live
- Vercel project `eqence` production is still 58bb7ba (created by Fathi); no deployment since. www.eqence.com /,
  /pricing, /faq, /app answer 200; api.eqence.com /health ok with db up. Nothing to revert.

### Open pull requests
- None. Branch feat/outreach-unsubscribe has no PR (see Needs Fathi 8).

### Needs Fathi
1. Please confirm which commit the API and worker on the server (api.eqence.com) are running. PRs #4, #7, #17, #23,
   #25, #41 (API) and #10, #12, #13, #41 (worker) need a server deploy if they are not there yet. The agent does not
   deploy to the server.
2. Vercel does not build agent pushes to main. Redeploy main (now 808e16d) in the Vercel dashboard, or check the
   project's Git settings so commits from the agent build. Until then PRs #2, #6, #9, #14, #15, #16, #18, #20, #21,
   #22, #24, #26, #27, #29 to #40 are not live: the live site still sends visitor IPs to ipapi.co and Google, and the
   unprotected www.eqence.com/api/waitlist mail endpoint (PR #36) is still reachable. Still the most important item.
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
   "Loading..." with no message; it says "AI-drafted"; and a failed checkout shows err.message directly (now the only
   app page not using errorText). All display only, but the page is checkout, so the agent will open a PR and leave it
   unmerged unless you say it may merge.
11. PR #31 removed the 15 machine translated menu languages. If you want more languages, they need reviewed text in
   I18nContext.tsx (or a translation provider named in the privacy policy).
12. After the Vercel redeploy, the RESEND_API variable in the Vercel project is no longer used by any code and can be
   deleted there (the API server uses its own RESEND_API_KEY).

### Next steps for the next run
1. Check Vercel for a build of 808e16d or later; if live, verify the public pages, Arabic and Japanese, the three item
   language menu, no request to ipapi.co, translate.googleapis.com or Google Fonts, /api/waitlist answering 404, the
   assistant returning focus on close, /app loading its chunk, the plan cards, and an app error message reading as a
   sentence. Revert at once if anything breaks.
2. If Fathi answered Needs Fathi 7, 8, 10 or 11, act on it (10: open the Billing PR; merge only with his go).
3. Visible focus pass in the signed in app (Playwright plus a pinned axe-core in a scratch folder, API mocked): inbox
   approve, edit and reject flow, connections form, brand voice form; every control shows a focus ring on Tab.
4. Public chat widgets (client/src/components/SiteChat.tsx, DemoChat.tsx) still show raw err.message (English server
   text inside the Arabic and Japanese site); route them through a localized fallback for non API errors.
5. API side: the Judge.me connect failure returns only "Could not connect to Judge.me"; consider a clearer message for
   a 401 or 403 from Judge.me ("Judge.me did not accept this shop domain and API token"), with a test (rides the next
   server deploy).
