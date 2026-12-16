# Step 14 • Personalized Donor Recommendations Report

**Date:** 2026-12-16  
**Scope:** Integration of `recommend.mjs`, `recommend.d.mts`, `ranking-weights.mjs`, `recommend.py`, `eval14.py`, `ranking-fixtures.json`, `test-recommend.mjs`, `metrics.txt`, `PawBridge-v4.ipynb`, and `STEP14.md`.

---

## 1. Features Implemented

- **Storage Version Isolation & Safe Migration** ([storage.ts](file:///d:/PawBridge/web/src/lib/storage.ts), [App.tsx](file:///d:/PawBridge/web/src/App.tsx)):
  - Upgraded simulation storage to `pawbridge.sim.v3`, lock `pawbridge-sim-state-v3`, and channel `pawbridge-sim-sync-v3`.
  - Added one-time migration from `pawbridge.sim.v2` under `commitWithLock` preserving receipts, `eligibleSkips`, sponsor balances, strategies, and IDs without deleting or writing back to `v2`, while ignoring `v2` storage events and refusing to overwrite schemas with `version > 3`.
  - Added a separate versioned preference store (`pawbridge.prefs.v1`) for preferences, opt-in history, and local display counts.
- **ML Recommendation Integration** ([recommendations.ts](file:///d:/PawBridge/web/src/lib/recommendations.ts), [recommend.d.ts](file:///d:/PawBridge/web/src/types/recommend.d.ts)):
  - Integrated `recommend()` from [recommend.mjs](file:///d:/PawBridge/recommend.mjs) and [ranking-weights.mjs](file:///d:/PawBridge/ranking-weights.mjs) without modifying trained coefficients.
  - Mapped `AnimalCase` fields (`remainingRM`, `daysLeft`, `eligibleSkips`, `status`, `views`, `species`, `category`) to `Bill14` and mapped `'Low exposure in this demo'` to `'Shown less often in this browser'`.
- **Collapsible `"Find a bill to support"` Panel** ([RecommendationPanel.tsx](file:///d:/PawBridge/web/src/components/RecommendationPanel.tsx)):
  - Collapsed by default; offers species (`Any`, `Cat`, `Dog`, `Other`) and category (`Any`, `Veterinary Care`, `Preventive Care`, `Recovery Care`, `Nutrition & Supplies`, `Other`) selectors, opt-in `"Use recent choices"` toggle, `"Clear preferences and history"`, `"By deadline"` fallback badge, up to 3 individual alternatives, and `"Review this bill"` using the existing restricted donation flow.
  - Freezes view counts while open and increments once per intentional opening (never on keystrokes, renders, or refreshes).
- **Shelter Species Support** ([ShelterDashboard.tsx](file:///d:/PawBridge/web/src/components/ShelterDashboard.tsx), [AnimalIllustration.tsx](file:///d:/PawBridge/web/src/components/AnimalIllustration.tsx)):
  - Added `Cat`, `Dog`, `Other`, and `Unknown` species options without inferring species from animal names.
- **Methodology & Notebook** ([HowItWorksSection.tsx](file:///d:/PawBridge/web/src/components/HowItWorksSection.tsx), [PawBridge.ipynb](file:///d:/PawBridge/PawBridge.ipynb)):
  - Promoted `PawBridge-v4.ipynb` to [PawBridge.ipynb](file:///d:/PawBridge/PawBridge.ipynb) (v3 backed up at `D:\PawBridge-v3-backup.ipynb`).
  - Added `"Personalized Campaign Recommendations"` with 4 Recharts visualizations (`Precision@3`, `Recall@3`, `NDCG@3`, and `NDCG@3 under changing donor preferences`) and exact metrics from [metrics.txt](file:///d:/PawBridge/metrics.txt).

---

## 2. Privacy Considerations

- History is strictly opt-in (`optInHistory: false` by default).
- Only the last 5 confirmed direct selections are stored as `{ species, category }` pairs in `pawbridge.prefs.v1` — no animal names, medical descriptions, invoice IDs, or monetary amounts are saved.
- Automatic bundles, cancellations, stale rejections, and unknown-only tags are never recorded; browsing never mutates sponsor balances or `eligibleSkips`.

---

## 3. Tests Executed & Actual Outcomes

| Command | Scope | Outcome |
|---|---|---|
| `node test.mjs` | Core `planner.mjs` parity & invariants | **Passed** (`Parity, validation and sponsor checks passed`) |
| `node check-quotes.mjs` | `600` complete `quote`/`earliest` checks | **Passed** (`600 complete quotes match Python`) |
| `node test-fair.mjs` | `300` Fair Funding quotes & `300` skip updates | **Passed** (`PASS: 300 quotes, 300 history updates, demo, bounds, direct gifts and invalid inputs`) |
| `node test-recommend.mjs` | `500` ML ranking comparisons & bounds | **Passed** (`PASS: 500 ordered ID comparisons, affordability, history override, cold start, eligibility and invalid inputs`) |
| `npm test --prefix web` | Vitest (`recommend.test.ts` 2 + `fair.test.ts` 5 + `App.test.tsx` 18) | **Passed** (`25 passed` across `3` files) |
| `npm run lint --prefix web` | `oxlint` across 31 files | **Passed** (`0 warnings, 0 errors`) |
| `npm run build --prefix web` | `tsc -b && vite build` | **Passed** (`web/dist` generated) |

### Unavailable in Environment
- Live interactive browser driving via `chrome_devtools` MCP was unavailable because the browser MCP server is not connected in this environment.

---

## 4. Known Limitations & Remaining Improvements

- Synthetic training and evaluation data share generator assumptions; historical preferences reduce NDCG@3 when donor tastes shift (`drift`: `0.2222` opt-in vs `0.3416` deadline) or are `neutral` (`0.3239` vs `0.4360`).
- All persistence remains local to the browser (`localStorage`), with no server-side shared balances or real payment processing.
