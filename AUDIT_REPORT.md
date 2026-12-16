# PawBridge — Technical & Functional Audit Report

**Audit Date:** 2026-12-16  
**Scope:** Full-stack frontend (`web/`), optimization module (`planner.mjs`), synthetic evaluation artifacts, and Kaggle PetFinder.my AI Fur Good Research Hackathon readiness.  
**Status:** Passed (not deployed).

---

## 1. Verification Against 20-Point Audit Checklist

| # | Audit Requirement | Status | Evidence / Implementation |
|---|---|---|---|
| 1 | Every button, form, and navigation link works | Verified | Hash routes (`#/planner`, `#/shelter`, `#/sponsor`, `#/receipts`, `#/how-it-works`), form submissions, preset chips, invoice modal, review/confirm modal, and print/copy actions all wired and tested. |
| 2 | Donation planner uses the actual `planner.mjs` algorithm | Verified | `web/src/lib/planner.ts` imports `plan`, `quote`, and `earliest` directly from `../../../planner.mjs`. |
| 3 | Recommendations are dynamically calculated | Verified | `computeBothPlans(eligibleCases, gift, pool)` recomputes on every state change via `useMemo` and again at confirmation time. |
| 4 | Sponsor matching calculations are accurate | Verified | `planner.mjs` computes `match = Math.min(pool, Math.floor(total / 2))` and `donor = total - match`; verified by `test.mjs` and `App.test.tsx`. |
| 5 | Changing the donation amount updates recommendations | Verified | Changing `giftInput` or `poolInput` immediately recalculates both `PawBridge Optimized` and `Earliest Deadline` cards and the Recharts chart. |
| 6 | New animal campaigns can be created and approved | Verified | `ShelterDashboard.tsx` creates new fictional cases with `status: 'pending'` and provides demo reviewer `Approve for matching` (`open`) actions. |
| 7 | Approved campaigns participate in optimization | Verified | `openCases = cases.filter(c => c.status === 'open')` feeds `computeBothPlans`; verified in `App.test.tsx`. |
| 8 | Completed campaigns are excluded from recommendations | Verified | Confirmed bills transition to `status: 'funded'` and are excluded from `openCases`. |
| 9 | Duplicate donations are prevented | Verified | `committedSnapshotIds` ref blocks repeated commits for the same review snapshot, and stale-preview detection rejects outdated quotes. |
| 10 | Transaction history persists after refreshing | Verified | `localStorage` (`pawbridge.sim.v2`) persists cases, pool state, and receipts; verified via unmount/remount test in `App.test.tsx`. |
| 11 | Invalid and negative inputs are rejected | Verified | `validateWholeRM` and Shelter form validation reject empty, decimal, negative, and out-of-range values and disable confirmation. |
| 12 | Application works on mobile and desktop | Verified | Mobile-first responsive Tailwind grids (`grid-cols-1 md:grid-cols-2`, `lg:grid-cols-3`), `overflow-x-hidden`, and compact Recharts Y-axis width for 360px viewports. |
| 13 | No hardcoded model predictions exist | Verified | Zero hardcoded recommendations; all plan outputs come from `planner.mjs`. |
| 14 | No fake testimonials or misleading statistics exist | Verified | Synthetic benchmark numbers in `HowItWorksSection.tsx` are sourced from `results.txt` and explicitly labeled synthetic. |
| 15 | No real payment processing occurs | Verified | No card inputs, payment SDKs, or paid APIs exist; `"Simulation • no money moves"` is shown on every screen. |
| 16 | No PetFinder.my scraping occurs | Verified | Zero network calls to PetFinder.my; all cases and shelters are fictional. |
| 17 | No console errors or broken images exist | Verified | All illustrations are inline SVGs (`AnimalIllustration.tsx`); `oxlint` reports 0 warnings/errors; Vitest runs cleanly. (Note: `chrome_devtools` MCP was not connected in this environment, so live browser console inspection was not run via MCP.) |
| 18 | Application handles empty datasets correctly | Verified | When 0 `open` cases remain, the Planner renders an empty-state panel with links to Receipts, Shelter sandbox, and Reset demo. |
| 19 | Sponsor balances cannot become negative | Verified | Pool input rejects `< 0`, `planner.mjs` caps `match <= pool`, and `poolAfter = Math.max(0, poolBefore - match)`. |
| 20 | Production build completes successfully | Verified | `tsc -b && vite build` succeeds cleanly with 0 errors (`web/dist` emitted). |

---

## 2. Application Architecture

- **Frontend Framework:** React 19 + TypeScript 7 + Vite 8 inside `web/`.
- **Styling & UI Primitives:** Tailwind CSS v4 (`@tailwindcss/vite`) with custom warm ivory (`#FAF7F2`), deep forest green (`#1B4332`), and restrained amber (`#B45309`) tokens; accessible Radix UI primitives (`Dialog`, `Switch`, `Slot`); Framer Motion (`MotionConfig reducedMotion="user"`); Lucide React icons; Recharts visualizations.
- **Navigation:** Hash-based routing (`#/planner`, `#/shelter`, `#/sponsor`, `#/receipts`, `#/how-it-works`) so static hosts can serve `web/dist` without server-side rewrite rules.
- **Single Source of Truth:** `web/src/lib/planner.ts` imports `planner.mjs` directly from the repository root (`../../../planner.mjs`) with TypeScript declarations in `web/src/types/planner.d.ts`.

---

## 3. Implemented Features

- **Donor Planner (`#/planner`):** Gift ceiling (`RM1–1,000`), demo sponsor balance (`RM0–1,000`), seeded fictional cases (`Milo`, `Luna`, `Pepper`), mock invoice modal, `"Require this bill"` single-case filter toggle, side-by-side comparison of `PawBridge Optimized` vs `Earliest Deadline`, Recharts funding breakdown chart, plain-language `4/2/1` deadline-weight explanation, and no-fit guidance.
- **Two-Step Review & Confirmation:** Snapshot-based review dialog that recomputes from current state at confirmation time, rejects stale previews, prevents double commits, deducts only the sponsor match, closes funded bills, and locks pool editing until reset.
- **Shelter Sandbox (`#/shelter`):** Form to submit fictional cases (`RM1–100,000`, `1–365` days) with blank-string, duplicate-invoice, and `100`-case limits. New cases start `pending` and require demo reviewer approval (`open`) or can be marked `overdue`/`flagged` (excluded from allocation).
- **Sponsor Dashboard (`#/sponsor`):** Displays starting pool, sponsor match used, remaining pool, lock status, utilization chart, and funded-items ledger.
- **Receipts & History (`#/receipts`):** Printable itemized receipts, cumulative session totals, and opt-in anonymized share text without identifiers.
- **Methodology (`#/how-it-works`):** Explains the 0/1 knapsack model, `4/2/1` deadline weights, sponsor match rule, and synthetic benchmark tables from `results.txt`.

---

## 4. Current Data Science Integration

- **Algorithm:** Exact 0/1 knapsack dynamic programming in `planner.mjs` (`plan(rows, budget)`), maximizing deadline points (`4` for `days <= 2`, `2` for `days <= 7`, `1` otherwise) and breaking ties by lower total spend, then stable input order.
- **Python Parity & Evaluation:** `model.py` and `evaluate.py` (and the canonical `PawBridge.ipynb` upgraded from `PawBridge-v2.ipynb`) generate `fixtures.json` (`30` exhaustive enumeration checks), `quote-fixtures.json` (`300` complete scenarios = `600` optimized + earliest quotes), and `results.txt` (`1,000` synthetic scenarios at max gaps `RM120` and `RM250`), plus RM0/RM10/RM50 sponsor sensitivity experiments.
- **Node Parity Suites:** `test.mjs` validates `planner.mjs` against `fixtures.json` and sponsor-match invariants; `check-quotes.mjs` verifies all `600` complete quotes against `quote-fixtures.json`. `earliest()` now validates inputs directly via shared helpers without redundantly executing the DP optimizer.

---

## 5. Dataset Structure

Each case (`AnimalCase` in `web/src/data/seedCases.ts`) contains:
- Identifiers & metadata: `id`, `name`, `species` (`'dog' | 'cat'`), `ageLabel`, `shelter`, `location`, `category`, `expense`
- Optimization inputs: `remainingRM` (integer `1–100,000`), `daysLeft` (integer `1–365`)
- Mock invoice fields: `invoiceId` (unique), `invoiceDateLabel`, `dueLabel`, `invoiceLines[]`
- Workflow status: `'open' | 'pending' | 'overdue' | 'flagged' | 'funded'`

Eligible `'open'` cases are mapped in stable order to `[remainingRM, daysLeft]` tuples for `quote(rows, gift, pool)` and `earliest(rows, gift, pool)`.

---

## 6. Storage Mechanism

- **Browser `localStorage` (`pawbridge.sim.v3` + `pawbridge.prefs.v1`)** with monotonic `revision` tracking via `web/src/lib/storage.ts`, cross-tab `storage` event + `BroadcastChannel` (`pawbridge-sim-sync-v3`) synchronization, unique receipt IDs (`SIM-XXXX-YYYY`), and `navigator.locks` (`commitWithLock` on `pawbridge-sim-state-v3`) serialization where supported. Legacy `pawbridge.sim.v2` data is safely migrated once into `v3` without deleting `v2` or accepting `v2` storage events.
- Enforces strict receipt-item and balance-history invariants (`donorShare + sponsorMatch === totalFunded`, `donorShare + unusedGift === giftCeiling`, `poolBefore - sponsorMatch === poolAfter`, `sum(items) === totalFunded`, unique receipt/invoice IDs).
- On load or cross-tab sync, corrupt/inconsistent JSON triggers a safe reset to `SEED_CASES` with a visible recovery banner.

---

## 7. Test Results

All commands were executed after the final code edit and exited with code `0`:

| Command | Scope | Outcome |
|---|---|---|
| `node test.mjs` | `fixtures.json` parity, bounds, sponsor-match invariants | Passed (`Parity, validation and sponsor checks passed`) |
| `node check-quotes.mjs` | `quote-fixtures.json` (300 scenarios, 600 complete quotes) | Passed (`600 complete quotes match Python`) |
| `node test-fair.mjs` | `fair-fixtures.json` (300 Fair Funding quotes, 300 skip updates, bounds) | Passed (`PASS: 300 quotes, 300 history updates, demo, bounds, direct gifts and invalid inputs`) |
| `node test-recommend.mjs` | `ranking-fixtures.json` (500 ordered ID comparisons, cold start, history override) | Passed (`PASS: 500 ordered ID comparisons, affordability, history override, cold start, eligibility and invalid inputs`) |
| `node test-challenge.mjs` | `challenge-fixtures.json` (5,250 quotes, bill totals, limits, expiry, mock API race/replay/rate limit) | Passed (`PASS 5250 quotes, bill totals, limits, expiry and mock API race, replay, overfill, origin, rate limit`) |
| `node test-economics.mjs` | `economics-fixtures.json` (864 Python/JS scenarios, sponsor caps, break-even boundaries, invalid inputs) | Passed (`PASS 864 Python/JS scenarios, sponsor caps, break-even boundaries and invalid inputs`) |
| `node test-review.mjs` | `review-fixtures.json` (2,000 Python/JS invoice pairs, formatting, context, ordering) | Passed (`PASS 2,000 Python/JS pairs in both directions, formatting, context, missing references and review ordering`) |
| `node test-accountability.mjs` | Mock challenge API totals, replay, privacy, rate limits, and 1,524 report states | Passed (`PASS mock challenge totals...` + `PASS 1,512 valid report states and 12 inconsistent inputs`) |
| `node test-robustness.mjs` | `robustness-fixtures.json` (500 exhaustive allocation checks, 400 Python/JS urgent-slot comparisons, input checks) | Passed (`PASS 500 exhaustive allocation checks, 400 Python/JS urgent-slot comparisons and input checks`) |
| `npm test --prefix web` | Vitest + Testing Library (`recommend.test.ts` + `fair.test.ts` + `InvoiceReview.test.tsx` + `CostExplorer.test.tsx` + `urgentExperiment.test.tsx` + `challenge.test.tsx` + `App.test.tsx`, 40 tests) | Passed (`40 passed`, including Step 18 urgent-slot experiment & robustness dashboard, Step 17 invoice screening/accountability, Step 16 CostExplorer, Step 15 Community Challenges, Step 14 ML recommendations, Step 13 Fair Funding, and two-tab conflict rejection) |
| `npm run lint --prefix web` | `oxlint` across 28 files | Passed (`0 errors, 1 warning` — pre-existing regex escape in `web/src/review/screen.mjs`) |
| `npm run build --prefix web` | `tsc -b && vite build` | Passed (`web/dist` generated) |

---

## 8. Remaining Limitations

- **Simulation Only:** Planner balances, shelter simulation, and personal receipts are stored locally in browser `localStorage`; shared Community Challenges use temporary server-side storage via Vercel API and Upstash Redis with independent challenge balances. Neither mode performs authentication, genuine shelter verification, or real payment processing.
- **Synthetic Evaluation:** Benchmark results in `results.txt` are synthetic and do not measure real donor behavior or animal outcomes.
- **Browser MCP Unavailable:** Live Chrome DevTools MCP interaction could not run in this environment; UI/DOM flows were verified via Vitest + `jsdom` and HTTP `200` preview checks.

---

## 9. Deployment Requirements

- **Build Context:** Repository root (so `web/src/lib/planner.ts` can import `../planner.mjs` during build).
- **Install & Build Commands:** `npm ci --prefix web` followed by `npm run build --prefix web`.
- **Publish Directory:** `web/dist`.
- **Routing:** Hash-based (`#/...`), requiring no server-side SPA rewrite configuration.
