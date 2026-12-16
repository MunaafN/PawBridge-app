# Step 18 • Recommendation robustness and independent solver checks

## Antigravity integration instructions

Read ROBUSTNESS.md, urgent-slot.mjs, test-robustness.mjs, the existing recommendation module, methodology, navigation, tests and styles before editing. Preserve unrelated changes. Keep Vercel root web. Do not change production planner or ranking weights. Do not download or scrape live listings. Do not deploy, push or edit Kaggle.

1. Run node test-robustness.mjs from the project root. The provided ES modules assume recommend.mjs and planner.mjs live beside the test. Adapt imports to actual paths if necessary. Use the existing ranking implementation. Never change test expectations to obtain a pass.

2. Add an isolated, optional “Which bills are easy to miss?” experiment on Methodology and a small link from the recommendations panel. Keep the production planner and real recommendation list unchanged. Use the provided compareUrgent with species only, no history. Import via the same pattern used for recommend.mjs. No network, saved history, view counts, receipts or case mutations. Clearly label simulated cases. No pledge actions here.

3. Provide four editable fictional alternatives. Start with three open dogs named Pip, Coco and Ash due in 8, 10 and 12 days and an open cat named Fern due tomorrow. Use unique string IDs, category vet, gaps RM20/25/30/40 respectively, zero skips, zero views, gift RM25, pool RM25, dog preference. Add dog/cat choice, editable whole-RM gift (1–1000), pool (0–1000), days (1–365), gap (1–100000), open/pending toggle and Reset example. Validate before comparing. Show the original and optional top three side by side (stack on small screens). Display the pet, deadline, gap and donor share. Explain the change in plain language and count preferences retained. Default original should show the three dogs, optional list Pip, Coco, Fern. At RM10 with RM25 pool only Pip fits. At RM5 no bill fits. Pending Fern must never appear. These are alternatives, never sum their costs or imply joint affordability.

4. Use robustness-results.json as a static aggregate for the Methodology table, following the project's build convention. Keep the large fixture file out of the client bundle. Include preference-first, deadline, ranker, coverage of urgent bills, eligibility gaps and the two baseline intervals. Show the 73 changes and 68 lost preferred options, group gap under scarce dogs and the 500 exhaustive checks with 10/477/13 trade-off. Keep denominator and synthetic limitations visible. Link the historical species source. Do not claim a learned advantage over preference-first, donations, fraud detection, adoption improvements or clinical impact.

5. Add keyboard-friendly labels, live updates, visible focus and responsive layout. Test the initial example, preference change, no-fit, pending, odd gaps, no sponsor, invalid inputs, reset, no side effects and navigation. Retain the Step 16 direct calculator URL and all Step 17 controls. Link ROBUSTNESS.md in README. Keep one canonical notebook by comparing PawBridge-v8.ipynb with tracked PawBridge.ipynb, backing up custom edits outside Git and merging the new section if necessary. Keep the Kaggle URL unchanged. Tell the owner which notebook to import.

6. Run each command below. Report actual results, tests unavailable, changed files and any issue. Do not call live APIs from tests.

    node test.mjs
    node check-quotes.mjs
    node test-fair.mjs
    node test-recommend.mjs
    node test-challenge.mjs
    node test-economics.mjs
    node test-review.mjs
    node test-accountability.mjs
    node test-robustness.mjs
    npm test --prefix web
    npm run lint --prefix web
    npm run build --prefix web

## Owner release notes

Once integrated, review the diff and stage only intended files. No new secrets, paid services or environment changes. Do not commit raw data. Verify the live example on a fresh page. In the existing Kaggle editor preserve any custom edits, import the merged v8 notebook, and use Add Input to attach PetFinder.my - AI Fur Good competition data. Look for the petfinder-adoption-prediction folder containing train.csv. The notebook searches under /kaggle/input for that folder, including nested train directories. It also supports the original Adoption Prediction competition folder when available and permitted. No photos are read.

Run all cells. In the robustness section look for “Verified from attached adoption train.csv” and counts 8132 and 6861. If the message says “Published Table 2 counts only”, check the attachment and folder name. Published counts reproduce the offline experiment, but that run has no raw CSV verification. An unexpected count stops the notebook for investigation. Save an executed version of the same public notebook. Confirm the eight original outputs plus robustness-results.json and robustness-fixtures.json. Download both and rerun node test-robustness.mjs beside them. This is a notebook update only.
