# PawBridge — Project Structure

## Repository Root (`d:\PawBridge`)

| File / Directory | Purpose |
|---|---|
| `planner.mjs` | Core 0/1 knapsack donation optimizer (`plan`, `quote`, `earliest`) used as the single source of truth by both tests and the web app. |
| `test.mjs` | Node.js parity, validation, and sponsor-match invariant test suite against `fixtures.json`. |
| `model.py` | Python reference implementation of the 0/1 knapsack planner and greedy baselines (`Smallest`, `Earliest`, `Ratio`). |
| `evaluate.py` | Synthetic benchmark and exhaustive-check evaluation script producing `results.txt` metrics. |
| `PawBridge.ipynb` | Kaggle notebook combining `model.py` and `evaluate.py` to regenerate `fixtures.json`. |
| `fixtures.json` | 30 synthetic test cases with expected optimal selections used by `test.mjs`. |
| `results.txt` | Synthetic benchmark outputs (max gap `RM120` and `RM250`) displayed in the Methodology view. |
| `README.md` | Public-ready project documentation (setup, demo steps, attribution, provenance, limitations, cost assumptions, and verified outcomes). |
| `BUILD.md` | Original phased hackathon starter brief preserved for reference. |
| `AUDIT_REPORT.md` | Technical and functional audit report covering all 20 verification criteria. |
| `Submission.md` / `Video.md` | Hackathon submission draft and video script notes. |
| `.gitignore` | Excludes `node_modules/`, `dist/`, `web/dist/`, `.env*`, credentials, and logs. |

## Frontend Application (`d:\PawBridge\web`)

| File / Directory | Purpose |
|---|---|
| `web/package.json` | Frontend dependencies (`react`, `recharts`, `framer-motion`, `lucide-react`, Radix UI, Tailwind CSS v4) and scripts (`dev`, `build`, `lint`, `test`, `preview`). |
| `web/vite.config.ts` | Vite 8 configuration with `@tailwindcss/vite`, `@/` alias, and parent directory `fs.allow` for importing `planner.mjs`. |
| `web/vitest.config.ts` | Vitest configuration using `jsdom` for end-to-end UI interaction tests. |
| `web/tsconfig.app.json` | Strict TypeScript 7 configuration for `web/src`. |
| `web/index.html` | HTML shell loading `Fraunces`, `Plus Jakarta Sans`, and `JetBrains Mono` fonts. |
| `web/src/index.css` | Tailwind CSS v4 entrypoint, warm ivory / forest green / amber design tokens, and print styles. |
| `web/src/types/planner.d.ts` | TypeScript module declaration for `*planner.mjs`. |
| `web/src/lib/planner.ts` | Typed wrapper around `planner.mjs` (`computeBothPlans`, `getDeadlineWeight`). |
| `web/src/lib/storage.ts` | `localStorage` persistence (`pawbridge.sim.v2`), schema validation, and corrupt-storage recovery. |
| `web/src/lib/utils.ts` | `cn()` class-merging utility for UI components. |
| `web/src/data/seedCases.ts` | Seeded fictional cases (`Milo`, `Luna`, `Pepper`) and `AnimalCase` / `CaseStatus` types. |
| `web/src/App.tsx` | Main application shell, hash router, budget/pool inputs, stale-safe two-step review/confirmation, and accessibility live regions. |
| `web/src/App.test.tsx` | Automated Vitest + Testing Library integration suite covering all core donor, shelter, sponsor, receipt, and recovery flows. |
| `web/src/components/AnimalIllustration.tsx` | Original inline SVG illustrations for Milo, Luna, Pepper, and the PawBridge logo. |
| `web/src/components/CaseCard.tsx` | Case card displaying expense details, deadline weight, mock invoice trigger, and `"Require this bill"` toggle. |
| `web/src/components/PlanComparison.tsx` | Side-by-side comparison of `PawBridge Optimized` vs `Earliest Deadline`, no-fit guidance, and `4/2/1` weight explanation. |
| `web/src/components/FundingBreakdownChart.tsx` | Recharts stacked bar chart comparing donor share, sponsor match, and unused gift. |
| `web/src/components/InvoiceDialog.tsx` | Modal displaying synthetic line-item invoice details. |
| `web/src/components/ShelterDashboard.tsx` | Shelter sandbox form (with validation & `100`-case limit) and demo reviewer approval/exclusion controls. |
| `web/src/components/SponsorDashboard.tsx` | Sponsor pool metrics, lock status, utilization chart, and funded-items ledger. |
| `web/src/components/ReceiptView.tsx` | Printable itemized receipts, session transaction summary, and opt-in anonymized share text. |
| `web/src/components/HowItWorksSection.tsx` | Methodology view presenting the knapsack model, sponsor rule, and synthetic `results.txt` tables. |
| `web/src/components/ui/*` | Reusable shadcn-style UI primitives (`button.tsx`, `card.tsx`, `badge.tsx`, `input.tsx`, `switch.tsx`, `dialog.tsx`). |
