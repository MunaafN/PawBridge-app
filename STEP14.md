# Step 14 • Donor recommendations

Copy the contents of the ZIP beside planner.mjs. Run node test-recommend.mjs. Give Antigravity this file and ask it to implement the instructions below. Keep the current public Kaggle version until the local build and UI tests pass.

## Antigravity integration instructions

Inspect the current tree and preserve unrelated edits. Read this entire document, recommend.mjs, recommend.d.mts, ranking-weights.mjs, test-recommend.mjs, App.tsx, seed data, storage validation, receipt and shelter components before changing files. No new services, scraping or payments. Keep the original planner, earliest and Fair Funding mathematics intact. Recommendations are a separate optional way to discover an individual expense. Do not add a fourth allocation strategy.

### 1. Protect existing demo history
A pre-Fair-Funding browser tab can reject a newer saved state and reset the old key. Check the current storage implementation. Introduce a new namespaced version for simulation writes, lock names and synchronization channels, isolated from legacy writers. Under a lock, if no current record exists, parse and validate the prior record once, preserve receipts, pool, eligible skips, strategies and IDs, and migrate into the new key. Do not write back to the old key. A reset must persist a fresh current-version record with increased revision so legacy state cannot reappear. Ignore old-key storage events. Never silently overwrite unknown future schemas. Explain that open older builds must be refreshed and changes made on old builds after migration remain separate. Keep revision checks and existing fallback behavior. Test legacy migration, a late legacy overwrite, reset, simultaneous confirmation and a stale review. No automatic removal of old records.

### 2. Adapt real case data
Import recommend from ../../../recommend.mjs in web/src/lib/recommendations.ts. Keep ranking-weights.mjs adjacent to recommend.mjs. Read the types in recommend.d.mts. Use stable IDs. Map remainingRM to gap, daysLeft to days, eligibleSkips ?? 0 to skips, actual status to status, local exposure count to views. Map Veterinary Care to vet, Preventive Care to preventive, Recovery Care to recovery and Nutrition & Supplies to nutrition. Use other for a deliberate Other choice and unknown for missing or ambiguous tags. Verify actual enum values in the app. Add a species field to shelter entry if needed. Tag Milo and Pepper dog and Luna cat. Never assume older fictional cases are dogs. Use unknown when missing. Do not infer from animal names. Validate new fields while accepting older data.

### 3. Build a small optional discovery panel
Keep the budget and plan comparison easy to reach. Add a collapsed “Find a bill to support” panel. Provide preference selectors for species and expense type, default Any (omit that key), a “Use recent choices” toggle off by default, and Clear preferences and history. Always leave the full list available. With no signals label the result “By deadline”. Display at most three alternatives from recommend(cases,gift,pool,preferences,history). Pass [] unless opted in. Show real name, due date, gap, individual donor amount, sponsor amount and one or two truthful reasons. Say “Each option uses the same available match. Choose one to review.” Scores are not probabilities. Replace “Low exposure in this demo” with “Shown less often in this browser” only if exposure is actually tracked. Explain that synthetic data trained the model. No extra button to confirm payments.

Only render valid quotes for valid inputs. Empty result should explain how to adjust the budget. “Review this bill” sets the existing restricted case by ID, then shows the original planner preview. No automatic confirmation. Clear restriction restores the full comparison. Never re-sort the input cases used by the allocation algorithms. While restricted, suppress alternative suggestions or require explicit clearing. Recheck eligibility and current revision before confirmation. Do not change eligibleSkips on clicks or previews.

### 4. Privacy and history
Treat optional choices and display counts as local demo data. Use a separate versioned preference store and avoid saving any medical text, names, invoice IDs or monetary amounts in taste history. Use the last five confirmed directly selected bills only, oldest first. Record each once after successful commit, only with opt-in. Ignore automatic bundles, cancellations, stale attempts and unknown-only tags. A present preference overrides history on that attribute. Disabling history must immediately stop using and collecting it. Clear deletes it. Demo reset clears preferences, history and displays too. Sync between current tabs. Count one display per suggested case per intentional panel opening, never per render, keystroke or refresh. Freeze view counts until the next opening to avoid reordering visible cards. Prevent any recommendation updates from overwriting financial state. Fall back gracefully if optional storage fails.

### 5. Methodology and documentation
Add a compact, clearly labeled synthetic evaluation with the exact numbers in metrics.txt. Explain the pairwise logistic ranker, separate training and evaluation seeds, and the limitation that training and test data share assumptions. Highlight changed-taste and neutral failures alongside mixed performance. Label 0.6575 as opt-in only. The default ranker scored 0.5615 and no-input deadline fallback 0.3477 in mixed testing. No claims about actual donation conversion. Keep existing charts and URLs. Compare PawBridge-v4.ipynb with the current canonical notebook and merge the new cells into PawBridge.ipynb without losing existing work. Keep one canonical notebook in Git after backing up local work. Ensure recommend.py and eval14.py are documented as source cells run in order, with eval14.py depending on recommend.py. Update README and write STEP14_REPORT.md.

### 6. Acceptance tests
Add tests for unknown tags, empty list, invalid budget, zero match, closed cases, affordability, changing preferences, opt-in consent and clearing, display count stability, direct-only history, no financial mutation by browsing, stale reviews, cross-tab resets, mobile overflow and keyboard navigation. With equal RM25 bills, a dog due tomorrow and a cat due in six days, both vet, zero views and skips, RM20 ceiling and RM20 pool, expect dog first without preferences and cat first with cat selected, even with recent dog history. Both show RM13 donor and RM12 sponsor. With zero pool neither fits. Verify existing planner ordering is unchanged. Run these commands in the repository root.

    node test.mjs
    node check-quotes.mjs
    node test-fair.mjs
    node test-recommend.mjs
    npm test --prefix web
    npm run lint --prefix web
    npm run build --prefix web

Report results including unavailable checks. Do not push, deploy or publish automatically.
