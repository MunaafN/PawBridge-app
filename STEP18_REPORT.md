# PawBridge Step 18 Verification & Integration Report

## 1. Files Created and Modified

- **Canonical Notebook Upgrade:**
  - Backed up previous canonical notebook to `D:\PawBridge-v7-backup.ipynb` (outside Git).
  - Promoted `d:\PawBridge\PawBridge-v8.ipynb` to `d:\PawBridge\PawBridge.ipynb`.
- **Frontend Modules & Tests:**
  - `web/src/types/recommend.d.ts` — added TypeScript declarations for `*urgent-slot.mjs` and `*robustness-results.json`.
  - `web/src/components/UrgentSlotExperiment.tsx` — created isolated `"Which bills are easy to miss?"` interactive comparison component using `compareUrgent` from `urgent-slot.mjs`.
  - `web/src/components/HowItWorksSection.tsx` — embedded `<UrgentSlotExperiment />` inside `#urgent-experiment` and added **Section 9: Model Robustness, Historical Calibration & Exhaustive Solver Check** using `robustness-results.json` (with `robustness-fixtures.json` excluded from the production bundle).
  - `web/src/components/RecommendationPanel.tsx` & `web/src/App.tsx` — added `"Which bills are easy to miss?"` navigation link routing to `#/how-it-works#urgent-experiment` and focusing `#urgent-experiment`.
  - `web/src/urgentExperiment.test.tsx` & `web/src/App.test.tsx` — added React tests for default Pip/Coco/Ash vs Pip/Coco/Fern comparison, RM10/RM5 budget changes, pending case exclusion, zero sponsor pool, species preference switching, invalid input handling, reset behavior, zero `localStorage` side effects, and Methodology robustness metrics rendering.
- **Documentation:**
  - Updated `README.md` (linking `ROBUSTNESS.md` and `node test-robustness.mjs`), `AUDIT_REPORT.md`, `PROJECT_STRUCTURE.md`, and created `STEP18_REPORT.md`.

## 2. Features Implemented

- **Interactive Recommendation Experiment (`#urgent-experiment`):** Judges can modify preferred animal species (`dog`/`cat`), donation budget (`RM1–1,000`), sponsor availability (`RM0–1,000`), and each simulated bill's amount, days remaining, and open/pending status. Side-by-side cards compare the production ranker against the optional urgent-slot rule, highlighting displaced preferred options and newly surfaced urgent bills without affecting receipts, balances, or recommendation history.
- **Model Robustness Dashboard:** Displays the 4 synthetic evaluation scenarios (`Historical species mix`, `Higher bills`, `Missing species`, `Rare dogs`) using responsive Recharts grouped bar charts and an accessible comparison table with preference hit rates, preference-first baseline, urgent visibility (`<= 2d`), no-fit rates, and 95% confidence intervals.
- **Historical Data Calibration & Independent Solver Check:** Explicitly documents the PetFinder Adoption Prediction training dataset (`14,993` profiles: `8,132` dogs and `6,861` cats) used solely for species ratio calibration, alongside the `500` eight-bill exhaustive allocation verification checks (`128,000` subset evaluations, `0` mismatches).

## 3. Exact Automated Test Results

- `node test.mjs` → `Parity, validation and sponsor checks passed` (exit code `0`)
- `node check-quotes.mjs` → `600 complete quotes match Python` (exit code `0`)
- `node test-fair.mjs` → `PASS: 300 quotes, 300 history updates, demo, bounds, direct gifts and invalid inputs` (exit code `0`)
- `node test-recommend.mjs` → `PASS: 500 ordered ID comparisons, affordability, history override, cold start, eligibility and invalid inputs` (exit code `0`)
- `node test-challenge.mjs` → `PASS 5250 quotes, bill totals, limits, expiry and mock API race, replay, overfill, origin, rate limit` (exit code `0`)
- `node test-economics.mjs` → `PASS 864 Python/JS scenarios, sponsor caps, break-even boundaries and invalid inputs` (exit code `0`)
- `node test-review.mjs` → `PASS 2,000 Python/JS pairs in both directions, formatting, context, missing references and review ordering` (exit code `0`)
- `node test-accountability.mjs` → `PASS mock challenge totals, replay, stale pledge, closure, public report privacy, creation and read limits` + `PASS 1,512 valid report states and 12 inconsistent inputs` (exit code `0`)
- `node test-robustness.mjs` → `PASS 500 exhaustive allocation checks, 400 Python/JS urgent-slot comparisons and input checks` (exit code `0`)
- `npm test --prefix web` → `7` test files, `40` tests passed (exit code `0`)

## 4. Lint and Production Build Results

- `npm run lint --prefix web` → `oxlint` finished with `0 errors` (`1` pre-existing regex escape warning in supplied `web/src/review/screen.mjs`).
- `npm run build --prefix web` → `tsc -b && vite build` succeeded cleanly (`web/dist` generated, exit code `0`).

## 5. Limitations and Unavailable Checks

- **Synthetic Scope:** Historical PetFinder species counts (`14,993` profiles) calibrate species proportions only; all veterinary bills, deadlines, budgets, and donor preferences remain synthetic, and exhaustive verification on 500 eight-bill problems does not establish clinical benefit or real-world donation outcomes.
- **Live Browser MCP:** Chrome DevTools MCP was not connected in this environment, so live viewport screenshots at 360px/1440px could not be captured; UI verification rests on Vitest + `jsdom` and production bundling checks.
