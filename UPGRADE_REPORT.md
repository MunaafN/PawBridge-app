# PawBridge v2 Upgrade Report

**Date:** 2026-12-16  
**Scope:** Integration of `PawBridge-v2.ipynb`, `check-quotes.mjs`, `quote-fixtures.json`, and `Antigravity.md` requirements into the existing PawBridge application.

---

## 1. Files Modified / Added / Removed

- **Modified:**
  - [planner.mjs](file:///d:/PawBridge/planner.mjs) — Extracted shared validation helpers (`validateRows`, `validatePlanArgs`, `validateGiftAndPool`) so `earliest()` validates inputs without executing `quote()`.
  - [PawBridge.ipynb](file:///d:/PawBridge/PawBridge.ipynb) — Promoted from `PawBridge-v2.ipynb` as the single canonical Kaggle CPU notebook (original backed up outside the repo at `D:\PawBridge-v1-backup.ipynb`).
  - [storage.ts](file:///d:/PawBridge/web/src/lib/storage.ts) — Added `revision` tracking, `generateReceiptId()`, `broadcastStateSync()`, strict receipt/case/balance-history invariant validation, and `commitWithLock()` via Web Locks (`navigator.locks`).
  - [App.tsx](file:///d:/PawBridge/web/src/App.tsx) — Added cross-tab `storage` + `BroadcastChannel` synchronization, stale-review invalidation with the required conflict message, pre-commit revision checks, Web Lock serialization, singular/plural `aria-live` grammar, and footer project links.
  - [HowItWorksSection.tsx](file:///d:/PawBridge/web/src/components/HowItWorksSection.tsx) — Upgraded Methodology section with problem formulation, 4/2/1 formula, RM0/RM10/RM50 sponsor sensitivity analysis, 5 Recharts visualizations, tradeoffs, and direct Kaggle Notebook, Source Code, and Competition Overview links.
  - [App.test.tsx](file:///d:/PawBridge/web/src/App.test.tsx) — Expanded Vitest integration suite to 13 tests including the exact two-tab confirmation conflict scenario.
  - [README.md](file:///d:/PawBridge/README.md), [AUDIT_REPORT.md](file:///d:/PawBridge/AUDIT_REPORT.md), [PROJECT_STRUCTURE.md](file:///d:/PawBridge/PROJECT_STRUCTURE.md) — Updated documentation with v2 results and commands.
- **Removed (promoted):**
  - `PawBridge-v2.ipynb` (promoted to `PawBridge.ipynb`).

---

## 2. Features Upgraded

1. **Independent `earliest()` Validation**: `earliest()` no longer runs the DP knapsack optimizer during validation, preserving all `RangeError` behavior and outputs.
2. **Strict Financial & Receipt Storage Invariants**: Rejects `null` items, non-integer/negative money, duplicate receipt/invoice IDs, and broken equations (`donorShare + sponsorMatch = totalFunded`, `donorShare + unusedGift = giftCeiling`, `poolBefore - sponsorMatch = poolAfter`, `sum(items) = totalFunded`).
3. **Cross-Tab Concurrency Protection**: `storage` events sync newer revisions across tabs, invalidate open stale review dialogs, and `navigator.locks` + revision checks prevent an outdated tab from overwriting a newer transaction.
4. **Data Science Methodology & Visualizations**: Added 5 Recharts charts (baseline comparison, sponsor balance vs completed bills, RM50 completions vs ≤2d urgent bills, RM50 funding distribution, and RM50 large-expense ≥ RM80 selection) clearly labeled as synthetic simulation results.

---

## 3. Bugs Fixed

- Eliminated redundant DP execution inside `earliest()`.
- Eliminated `react(set-state-in-effect)` `oxlint` warning in `App.tsx` by keeping `useEffect` purely for syncing to `localStorage` without synchronous `setState` calls.
- Prevented outdated tabs from silently overwriting newer `localStorage` revisions.

---

## 4. Tests Performed & Outcomes

| Command | Result |
|---|---|
| `node test.mjs` | **Passed** — `Parity, validation and sponsor checks passed` |
| `node check-quotes.mjs` | **Passed** — `600 complete quotes match Python` |
| `npm test --prefix web` | **Passed** — `13 passed` in `web/src/App.test.tsx` (1 test file) |
| `npm run lint --prefix web` | **Passed** — `oxlint`: `0 warnings, 0 errors` across 26 files |
| `npm run build --prefix web` | **Passed** — `tsc -b && vite build` (`web/dist` generated) |

### Tests Unavailable in This Environment
- Live interactive browser driving via `chrome_devtools` MCP was unavailable because the `chrome_devtools` MCP server is not connected in this environment; cross-tab events, DOM interactions, and storage recovery were verified via Vitest + `jsdom`.

---

## 5. Remaining Limitations & Recommended Next Improvements

- **Local Browser State Only**: `localStorage` and Web Locks coordinate same-origin browser tabs only and do not provide server-side financial security or shared cross-user balances.
- **Large-Bill Disadvantage**: As shown in the RM50 synthetic experiment (`2.2%` vs `11.0%` selection for affordable bills ≥ RM80), whole-bill optimization with lower-spend tie-breaking can disadvantage large expenses. Future pilot work should explore shelter-approved partial milestones alongside direct animal selection.
