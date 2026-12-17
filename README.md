# PawBridge — Intelligent Donation Planner (Simulation)

[Open the live planner](https://pawbridge-app-woad.vercel.app/) · [Run the public notebook](https://www.kaggle.com/code/munaafnadeem/pawbridge-intelligent-rescue-fund-allocation) · [Step 23 QA](PawBridge-Step23-QA-Report.md)

**Simulation only.** No real money is transferred. Planner data stays in your browser. Shared challenges use temporary server-side storage. All cases and balances are fictional. Portraits are AI-generated. The app never queries or scrapes the live PetFinder.my site.

## Check the displayed research results

Run `python verify24.py` from this directory using Python with Matplotlib installed. It executes the repository notebook in a temporary folder and checks the four benchmark groups used by the interface, the model weights and the robustness results.

## Try it in one minute

1. In a fresh browser session, choose **Plan a Gift**, then **Compare Plans**. RM is Malaysian ringgit. With a RM20 gift and RM20 sponsor balance, compare two completed bills against the single bill due tomorrow.
2. Set sponsor balance to zero and keep the gift at RM20. The optimizer now covers only Luna. Try a gift of RM31 with RM9 sponsor capacity to recover two bills. A donor can choose the earliest plan if Milo matters most.
3. Restore the original RM20 limits. Review Milo’s RM35 bill, split RM18 and RM17. Confirm the simulation, reload Receipts and return to Planner. The sponsor has RM3 left. Use Reset demo only on your own test state.

[Monthly funding scenarios](https://pawbridge-app-woad.vercel.app/#/how-it-works#funding-costs) · [Recommendation trade-offs](https://pawbridge-app-woad.vercel.app/#/how-it-works#urgent-experiment) · [Community challenges](https://pawbridge-app-woad.vercel.app/#/challenge)

## Overview

When a shelter has multiple outstanding bills and a donor offers a capped gift alongside a matching sponsor pool, simple sorting can leave urgent or combinable bills unfinished. PawBridge lets donors compare:

1. **PawBridge Optimized (`quote`)**: A 0/1 knapsack optimizer in [`planner.mjs`](planner.mjs) that maximizes total deadline points (`4` pts if due within 2 days, `2` pts within 7 days, `1` pt otherwise; ties broken by lower total spend, then stable list order).
2. **Earliest Deadline (`earliest`)**: A greedy baseline that funds bills in ascending order of days remaining.
3. **Fair Funding (`fairQuote`)**: An optional third policy in [`fair.mjs`](fair.mjs) that first covers as many bills due within 2 days as possible, then maximizes adjusted points (`4/2/1` deadline pts + `1` for `RM80+` + up to `3` eligible skips), breaking ties by higher spend.

Deadline points reflect time remaining. Fair Funding adds explicit policy weights. Neither measures clinical severity. Spare gift capacity is never silently allocated.

## Setup & Local Commands

Use Node 24 and npm. The planner and practice mode run locally without external credentials. Shared rooms need a Vercel-compatible server runtime and temporary Redis storage. Set UPSTASH_REDIS_REST_URL and UPSTASH_REDIS_REST_TOKEN as server-only environment variables in the hosting dashboard. Never put secrets in source control or a VITE_ variable. Plain Vite does not provide the shared-room API.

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

# 10. Start the development server. Use a second terminal for the next commands.
npm run dev --prefix web

# 11. Run automated frontend interaction tests
npm test --prefix web

# 12. Run linter and production build
npm run lint --prefix web
npm run build --prefix web

# 13. Preview production build locally
npm run preview --prefix web -- --port 4173 --strictPort
```

## Demo Walkthrough

1. **Explore** opens with the care gallery. Choose **Plan a Gift** to set a gift of RM1–1,000 and sponsor capacity of RM0–1,000. Only approved open bills qualify. The gallery estimates one sponsor share at a time.
2. **Compare Plans**: With defaults (`RM20` + `RM20`), **PawBridge Optimized** completes **Luna + Pepper** (`RM40` total: `RM20` donor, `RM20` sponsor match, `RM0` unused), whereas **Earliest Deadline** completes **Milo** (`RM35` total: `RM18` donor, `RM17` sponsor match, `RM2` unused).
3. **Require Specific Bill**: Open **Choose a specific pet** and select an open case to filter the planner to that bill alone.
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

## Reproducing the evidence

Run the 18 Python code cells in the public notebook in order. Keep a copy of the ten generated files in a separate directory and compare with this repository before changing anything. The reference species mix uses historical profile counts. Check the printed source message to distinguish direct CSV verification from the published-count fallback. Both paths are intended to produce the same numerical results.

- [Technical checks](qa21/after/checks.json) cover 43 web tests in eight files, build, lint and nine Node suites. These Step 21 checks are historical. Step 23 logged two lint warnings.
- [Browser evidence](qa21/after/browser.json) covers eight cases at four widths. [Route checks](qa21/after/routes.json) cover deferred loading and recovery.
- [Local performance comparison](qa21/after/summary.md) reports three mobile Lighthouse runs per build. It makes no claim about public visitor speeds or real donor behavior.
- [Step 21 setup](STEP21.md) explains how to run the full checks. The verified app has no new runtime dependency for those checks.

The notebook trains a recommendation model using simulated preferences. [Exported weights](ranking-weights.mjs) drive [the browser ranking](recommend.mjs). The planner separately selects complete bills. [Robustness results](ROBUSTNESS.md) explain why preference matching can hide an urgent bill.
