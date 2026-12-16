# Step 15 • Community Sponsor Challenges Report

**Date:** 2026-12-16  
**Scope:** Integration of `web/api/challenge.mjs`, `web/src/challenge/*`, `test-challenge.mjs`, `challenge-fixtures.json`, `results15.txt`, `PawBridge-v5.ipynb`, and `STEP15.md`.

---

## 1. Files Created & Modified

- **Created:**
  - [challengeHelpers.ts](file:///d:/PawBridge/web/src/lib/challengeHelpers.ts) — `sessionStorage` unresolved-pledge recovery (`pb15:unresolved:<id>`), tier threshold helper, ID validation, and Canvas PNG campaign card generator.
  - [CommunityChallenges.tsx](file:///d:/PawBridge/web/src/components/CommunityChallenges.tsx) — Shared Challenge (`#/challenge/<id>`) and Practice on this device (`#/challenge`) UI, pledge review/confirmation, replay recovery, shareable card, and printable aggregate report.
  - [challenge.test.tsx](file:///d:/PawBridge/web/src/challenge.test.tsx) — Automated Vitest suite covering Practice isolation, no silent fallback, direct link reload + `sessionStorage` replay, `409` stale rejection, full/expired states, and aggregate report.
- **Modified:**
  - [App.tsx](file:///d:/PawBridge/web/src/App.tsx) — Added `#/challenge` and `#/challenge/<id>` hash routing, navigation tab, and home workspace entry button.
  - [HowItWorksSection.tsx](file:///d:/PawBridge/web/src/components/HowItWorksSection.tsx) — Added synthetic eight-offer Community Challenge benchmark results (`RM187.21` flat vs `RM181.65` tier, `58.9%` completion).
  - [PawBridge.ipynb](file:///d:/PawBridge/PawBridge.ipynb) — Promoted `PawBridge-v5.ipynb` (v4 backed up at `D:\PawBridge-v4-backup.ipynb`).
  - [README.md](file:///d:/PawBridge/README.md), [AUDIT_REPORT.md](file:///d:/PawBridge/AUDIT_REPORT.md), [PROJECT_STRUCTURE.md](file:///d:/PawBridge/PROJECT_STRUCTURE.md) — Updated documentation.

---

## 2. Features Implemented

- **Independent Challenge Rooms (`#/challenge`, `#/challenge/<id>`)**: Supports Care Circle (`care`) and Meal Circle (`food`), `RM50`/`RM75`/`RM100` caps, `24`/`72`/`168` hour durations, and `Flat 1:1` or `Tiered` matching without touching personal planner allocations, Fair Funding skip counts, or local receipts.
- **Explicit Mode Separation**: `Shared challenge` uses `client.mjs` + `/api/challenge`; `Practice on this device` runs strictly in memory via `engine.mjs` with no share links or API calls. Failed shared requests never silently fall back to Practice.
- **Stale Review, Replay & Error Handling**: Discards stale reviews on edits, navigation, expiry, or version change; saves unresolved `prepared` requests (including `nonce`) in `sessionStorage` for manual retry on `503`/timeout without auto-submitting; handles `400`, `404`, `409`, `429`, and `503` cleanly.
- **Invite & Aggregate Report**: Copyable link with selectable input, native `navigator.share` when supported, downloadable Canvas PNG card, and print-friendly aggregate report (no names, tokens, or nonces; explicitly notes pledge count is not a unique visitor count).

---

## 3. Automated Test, Lint & Build Results

- `node test.mjs` → `Parity, validation and sponsor checks passed` (exit `0`)
- `node check-quotes.mjs` → `600 complete quotes match Python` (exit `0`)
- `node test-fair.mjs` → `PASS: 300 quotes, 300 history updates, demo, bounds, direct gifts and invalid inputs` (exit `0`)
- `node test-recommend.mjs` → `PASS: 500 ordered ID comparisons, affordability, history override, cold start, eligibility and invalid inputs` (exit `0`)
- `node test-challenge.mjs` → `PASS 5250 quotes, bill totals, limits, expiry and mock API race, replay, overfill, origin, rate limit` (exit `0`)
- `npm test --prefix web` → **4 test files, 29 tests passed** (exit `0`)
- `npm run lint --prefix web` → `oxlint`: **0 warnings, 0 errors** across 39 files (exit `0`)
- `npm run build --prefix web` → `tsc -b && vite build` succeeded (`web/dist`, exit `0`)

---

## 4. Database Configuration Required

Before deploying Shared mode to Vercel:
1. Create an Upstash Redis database (separate Preview and Production databases recommended, with usage limits).
2. In Vercel Project Settings (Root Directory: `web`, Framework Preset: `Vite`), set server-only environment variables:
   - `UPSTASH_REDIS_REST_URL`
   - `UPSTASH_REDIS_REST_TOKEN` (writable token; never prefix with `VITE_`).

---

## 5. Remaining Limitations & Untested Functionality

- Live Upstash Redis + Vercel serverless `/api/challenge` end-to-end testing in two real browsers must be performed on a Vercel Preview deployment after setting the Upstash environment variables.
- Interactive `chrome_devtools` MCP browser driving was unavailable in this environment (UI/DOM flows were verified via Vitest + `jsdom`).
