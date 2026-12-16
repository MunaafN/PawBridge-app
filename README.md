# PawBridge — Intelligent Donation Planner (Simulation)

> **Simulation • no money moves.**  
> PawBridge is a local browser simulation built for the **Kaggle PetFinder.my AI Fur Good Research Hackathon**. All animals, shelters, invoices, sponsor balances, and receipts are 100% fictional. No real money is collected or transferred, and PetFinder.my is never scraped or queried.

## Overview

When a shelter has multiple outstanding bills and a donor offers a capped gift alongside a matching sponsor pool, simple sorting can leave urgent or combinable bills unfinished. PawBridge lets donors compare:

1. **PawBridge Optimized (`quote`)**: A 0/1 knapsack optimizer in [`planner.mjs`](planner.mjs) that maximizes total deadline points (`4` pts if due within 2 days, `2` pts within 7 days, `1` pt otherwise; ties broken by lower total spend, then stable list order).
2. **Earliest Deadline (`earliest`)**: A greedy baseline that funds bills in ascending order of days remaining.
3. **Fair Funding (`fairQuote`)**: An optional third policy in [`fair.mjs`](fair.mjs) that first covers as many bills due within 2 days as possible, then maximizes adjusted points (`4/2/1` deadline pts + `1` for `RM80+` + up to `3` eligible skips), breaking ties by higher spend.

Scores refer **only to deadlines**, never medical priority or clinical severity. Spare gift capacity is never silently allocated.

## Setup & Local Commands

Prerequisites: **Node.js 22+** (tested on Node `v26.15.0` and npm `11.21.3`). No API keys or external services are required.

```bash
# 1. Run core optimizer parity, validation, and sponsor-match tests
node test.mjs

# 2. Run 600-quote parity suite against Python notebook fixtures
node check-quotes.mjs

# 3. Run 300-quote Fair Funding parity and skip-history suite
node test-fair.mjs

# 4. Run 500-comparison ML recommendation parity suite
node test-recommend.mjs

# 5. Run 5,250-quote Community Challenge & mock API suite
node test-challenge.mjs

# 6. Run 864-scenario monthly economics & break-even parity suite
node test-economics.mjs

# 7. Run 2,000-pair invoice review & 1,524-state accountability suites
node test-review.mjs
node test-accountability.mjs

# 8. Run Step 18 robustness, urgent-slot, and exhaustive solver parity suite
node test-robustness.mjs

# 9. Install frontend dependencies (from repository root)
npm ci --prefix web

# 4. Start local development server
npm run dev --prefix web

# 5. Run automated frontend interaction tests
npm test --prefix web

# 6. Run linter and production build
npm run lint --prefix web
npm run build --prefix web

# 7. Preview production build locally
npm run preview --prefix web -- --port 4173 --strictPort
```

## Demo Walkthrough

1. **Donor Planner (`#/planner`)**: Opens with `"What can RM20 finish today?"`, gift ceiling `RM20` (`RM1–1,000`), demo sponsor balance `RM20` (`RM0–1,000`), and three seeded fictional cases (**Milo** `RM35` due in 1 day, **Luna** `RM20` due in 2 days, **Pepper** `RM20` due in 2 days).
2. **Compare Plans**: With defaults (`RM20` + `RM20`), **PawBridge Optimized** completes **Luna + Pepper** (`RM40` total: `RM20` donor, `RM20` sponsor match, `RM0` unused), whereas **Earliest Deadline** completes **Milo** (`RM35` total: `RM18` donor, `RM17` sponsor match, `RM2` unused).
3. **Require Specific Bill**: Toggle **Require this bill** on any open case to filter the planner to that bill alone.
4. **Two-Step Review & Confirmation**: Click **Review simulated gift**, verify the recomputed quote, and click **Confirm simulation** to deduct only the sponsor match from the pool, mark selected bills as funded, lock pool editing until reset, and save an itemized receipt in `localStorage`.
5. **Shelter Sandbox (`#/shelter`)**: Submit new fictional cases (starts `pending`), enforce unique invoice IDs and `100`-case limits, and test demo reviewer approval (`open`) or exclusion (`overdue` / `flagged`).
6. **Sponsor View (`#/sponsor`) & Receipts (`#/receipts`)**: Inspect starting pool, match used, remaining balance, funded items ledger, printable receipts, and opt-in anonymized share text.
7. **Methodology (`#/how-it-works`)**: Review the 0/1 knapsack rules and synthetic benchmark tradeoffs from [`results.txt`](results.txt).

## Attribution & Data Provenance

- **Competition**: [Kaggle PetFinder.my AI Fur Good Research Hackathon](https://www.kaggle.com/competitions/petfinder-ai-fur-good/overview)
- **Optimization & Evaluation Source**: [`planner.mjs`](planner.mjs), [`model.py`](model.py), [`evaluate.py`](evaluate.py), [`PawBridge.ipynb`](PawBridge.ipynb), [`fixtures.json`](fixtures.json), and [`results.txt`](results.txt).
- **Data Provenance**: All case data (`Milo`, `Luna`, `Pepper`), shelter names, and invoice line items are fictional. Benchmark comparisons in [`results.txt`](results.txt) are generated from synthetic random scenarios (`12` bills, budgets `RM20–150`, verified against `30` exhaustive checks). No real PetFinder.my listings or donor records are used.

## Limitations & Cost Assumptions

- **Planner State vs. Temporary Shared Challenges**: Planner balances, shelter simulation, preferences, and personal receipts use local browser `localStorage` (`pawbridge.sim.v3` and `pawbridge.prefs.v1`). Shared Community Challenges (`#/challenge/<id>`) use temporary server-side storage through the Vercel API (`/api/challenge`) and Upstash Redis (`SET NX` / Lua CAS) with independent challenge balances that do not affect planner balances. No real payments or genuine shelter verification occur, and shared challenges use simulated pledges only.
- **No Real Payments**: No card inputs, payment processors, or paid APIs are integrated.
- **Synthetic Benchmarks**: Simulation averages (`6.217` vs `5.753` points at max gap `RM120`) measure the model's own deadline objective on synthetic data and do not establish real-world donor conversion or animal outcomes.
- **Cost Assumptions & Pilot Payout Flow**: See [`ECONOMICS.md`](ECONOMICS.md) and the interactive **Monthly funding scenarios** calculator in Methodology (`#/how-it-works#funding-costs`). All optimization and ML ranking run client-side in the browser with RM0 per-request inference cost. Illustrative organizational pilot assumptions (Vercel Pro RM90/mo, Upstash Free within 500k commands, 3% + RM0.50 processing, RM50 monthly review/support) yield a RM438.00 balance at 20 RM20 donors with RM200 sponsor match, RM238.00 without sponsor, and a −RM45.50 shortfall at 5 donors. In a real pilot, verified shelters would submit invoices, a server would reserve bill capacity and sponsor funds before payment, and only reconciled provider confirmations would release payouts.
- **Trust, Invoice Screening & Accountability**: See [`TRUST.md`](TRUST.md) and the **Invoice Screening and Trust** section in Methodology (`#/how-it-works`). Shelter review uses deterministic local screening (`screen.mjs`) for exact duplicates, normalized formatting collisions, and one-character edits (`pet`, `shelter`, `category` match on ≥ 6 normalized chars), requiring explicit human acknowledgment without accusing shelters of fraud. Shared Community Challenge reports reconcile donor/sponsor/bill totals via `checkReport` (`report.mjs`) before displaying totals or exports.
- **Model Robustness & Independent Solver Verification**: See [`ROBUSTNESS.md`](ROBUSTNESS.md), the interactive **Which bills are easy to miss?** experiment (`#/how-it-works#urgent-experiment`), and the **Model Robustness, Historical Calibration & Exhaustive Solver Check** dashboard in Methodology. Historical calibration uses only the species ratio (`8,132` dogs and `6,861` cats across `14,993` profiles) from the Kaggle PetFinder Adoption Prediction training dataset; all bills, deadlines, budgets, and donor preferences remain synthetic, and `500` eight-bill allocation problems (`128,000` subset checks) matched the exact optimum and minimum spend (`0` mismatches).
- **Canonical Kaggle Notebook**: [`PawBridge.ipynb`](PawBridge.ipynb) ([Public Kaggle Notebook](https://www.kaggle.com/code/munaafnadeem/pawbridge-intelligent-rescue-fund-allocation)).

## Verified Command Outcomes

- `node test.mjs` → `Parity, validation and sponsor checks passed` (exit code `0`)
- `node check-quotes.mjs` → `600 complete quotes match Python` (exit code `0`)
- `node test-fair.mjs` → `PASS: 300 quotes, 300 history updates, demo, bounds, direct gifts and invalid inputs` (exit code `0`)
- `node test-recommend.mjs` → `PASS: 500 ordered ID comparisons, affordability, history override, cold start, eligibility and invalid inputs` (exit code `0`)
- `node test-challenge.mjs` → `PASS 5250 quotes, bill totals, limits, expiry and mock API race, replay, overfill, origin, rate limit` (exit code `0`)
- `node test-economics.mjs` → `PASS 864 Python/JS scenarios, sponsor caps, break-even boundaries and invalid inputs` (exit code `0`)
- `node test-review.mjs` → `PASS 2,000 Python/JS pairs in both directions, formatting, context, missing references and review ordering` (exit code `0`)
- `node test-accountability.mjs` → `PASS mock challenge totals, replay, stale pledge, closure, public report privacy, creation and read limits` + `PASS 1,512 valid report states and 12 inconsistent inputs` (exit code `0`)
- `node test-robustness.mjs` → `PASS 500 exhaustive allocation checks, 400 Python/JS urgent-slot comparisons and input checks` (exit code `0`)
- `npm test --prefix web` → `7` test files, `40` tests passed (`recommend.test.ts` + `fair.test.ts` + `InvoiceReview.test.tsx` + `CostExplorer.test.tsx` + `urgentExperiment.test.tsx` + `challenge.test.tsx` + `App.test.tsx`, exit code `0`)
- `npm run lint --prefix web` → `oxlint` passed with `0` errors (`1` pre-existing regex escape warning in supplied `web/src/review/screen.mjs`)
- `npm run build --prefix web` → `tsc -b && vite build` succeeded cleanly (`web/dist` generated, exit code `0`)
