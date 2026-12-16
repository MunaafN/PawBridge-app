# Step 15 • Community sponsor challenges

Merge this package into the project root beside planner.mjs. Preserve your existing web directory and changes. The two web subdirectories contain the API and client logic. The React screens are the integration task below. Keep the existing public notebook while testing. No credentials go in this folder.

## Antigravity instructions

Read the router, App.tsx, existing planner, recommendations, tests, styles, Vercel settings, web/api/challenge.mjs and web/src/challenge/* before editing. Implement the following, including tests. Preserve all previous features and user changes. Do not commit, push, deploy or change Kaggle. No payments, real pets, uploads, scraping, user accounts, contact information or analytics. The challenge uses an independent sponsor pool per room. Never touch planner allocations, recommendations, local receipts, history, shelter controls or saved balances. No new allocation strategy. Label every challenge, receipt, share card and report “Simulation only • No money moves.”

### 1. Create and open

Add a Community Challenges entry from home and navigation. Support #/challenge and #/challenge/<id>, including reload and direct entry. Use the existing design system, responsive layout, visible focus, live status announcements, accessible progress bars and no horizontal scrolling at 360px. Show the key action and remaining goal before background material.

Offer Shared challenge and explicitly separate Practice on this device. Practice calls create(track,cap,hours,Date.now(),policy) and preview from engine.mjs in memory only. Explain that practice resets on reload. No share link for practice. Never turn a failed shared action into a practice success. A Vite-only dev server does not run the Vercel API.

For shared mode import client.mjs. Ask for Care Circle (care, default) or Meal Circle (food), cap RM50/75/100 (default 100), duration 24/72/168 hours (default 168), flat or tier (default flat). Call createRoom(track,cap,hours,policy) on deliberate click only. Disable duplicate submits. Route to the returned id. Explain that anyone with the link can make simulated pledges. No ownership verification. Never expose database secrets or call Redis from React.

Load readRoom(id) on entry, manual refresh and return to focus, avoid polling. Ignore late responses after room changes and never overwrite a newer revision. Show summary(state) and state.donor, combined out of RM200, remaining sponsor funds, pledge count from version, deadline in local time and three bill balances. Bills fill in order. Distinguish partial from complete. Stop pledge controls at RM200 or state.ends, with server authoritative. Closed by time remains viewable for approximately 24 more hours. Reaching the goal early leaves the report visible until the scheduled end plus 24 hours.

### 2. Review and confirm

Use integer RM1–100. Explain flat 1:1 until the cap. Tier releases RM1 per RM2 of the first RM40 cumulatively, then 1:1 for the next RM40, then 2:1 up to the cap. Show the next threshold only when applicable. Use prepare(id,state,amount) once per review. Display quote.gift, match, unused, total and changes to bills via summary(quote.next). Require explicit confirmation. Discard reviews on edits, navigation, expiry or observed version change. Never post on route entry.

Call confirmPledge(prepared) once, disable during submission, display receipt.number, gift, match, unused, total and returned state on success. On timeout or 503 keep the same prepared object including nonce for manual retry. Retain unresolved requests in sessionStorage keyed by room, validate and recover on reload, never auto-submit. Prevent a fresh pledge while unresolved. A replay is one receipt. For 409 refresh and require a new review. Show friendly invalid input, missing/expired link, 429 wait one minute and service-unavailable states. Never show a success without a server response in shared mode. Keep other features usable during outages.

### 3. Invite and report

Use challengeCard(id,state) for share text and an absolute URL based on the current origin. Include a Copy link button with selectable fallback, native share if supported and downloadable canvas PNG with group name, goal, split, complete bill count, deadline, simulation disclosure and legible link. Offer a print-friendly aggregate report with timestamp, policy, cap, balances, each bill, pledge count and status. No names, tokens, nonces or ledger. State that pledge count is not a unique visitor count. Explain on Methodology that the 1,000 synthetic eight-offer sequences at RM100 cap gave RM187.21 mean combined under flat vs RM181.65 tier and 58.9% completion for each. No claim of real donor growth.

### 4. Verify

Add Vitest UI tests covering both tracks, practice isolation, direct link reload, duplicate clicks, stale review, no silent fallback, replay after timeout, full and expired states, sharing fallback and print totals. Check responsive layout and keyboard use in a browser where available. Run from the repository root and report exact results and anything untested.

    node test.mjs
    node check-quotes.mjs
    node test-fair.mjs
    node test-recommend.mjs
    node test-challenge.mjs
    npm test --prefix web
    npm run lint --prefix web
    npm run build --prefix web

## Owner deployment checklist

1. Create an Upstash Redis database. For a public demo use a dedicated database with usage limits. Use separate Preview and Production databases where possible. In Vercel project settings confirm root web and Vite preset. Add UPSTASH_REDIS_REST_URL and UPSTASH_REDIS_REST_TOKEN as server environment variables for each deployment environment. Use the writable token. Never use VITE_ or paste secrets into chat, GitHub or Kaggle. Redeploy after changes. Preserve API routes if you have a custom catch-all rewrite.
2. Deploy a preview from a branch first. Use the same deployment origin in two browsers with access. Create Care Circle, RM100, 24 hours, tier. Both review RM40 at zero. Confirm A, then B. Only one should succeed. B may already have invalidated its review on focus. Refresh B and confirm a fresh RM40, then offer RM50 on A after refresh.
3. Expected combined totals are RM60, RM140 and RM200. Last review accepts RM20, matches RM40 and leaves RM30 unused. Both browsers must show RM100 donor, RM100 matched, three completed bills and exactly three pledges after reload. Check the original planner receipts and balance did not change. In a fresh flat room RM25 should yield RM50. Test copy, opening an invite, card and report. Merge after passing and repeat on production with a signed-out visitor.
4. The API uses server-side rate counters, room expiry and atomic conditional updates. This is a public simulation with limited abuse protection, no verified sponsor identities and no payment processing. Monitor database usage. A link grants participation. Avoid sensitive information.
5. Update the existing Kaggle notebook by importing PawBridge-v5.ipynb into the editor after backing up any custom edits. Review the existing title and visibility. Run all cells on CPU and save a full executed version. Verify fixtures.json, quote-fixtures.json, fair-fixtures.json, ranking-fixtures.json, ranking-weights.mjs and challenge-fixtures.json under Output. Compare the latter with the supplied file by running node test-challenge.mjs using the Kaggle export beside the test. Saving a notebook does not submit the competition entry.
