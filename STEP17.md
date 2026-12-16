# Step 17 • Invoice review and sponsor accountability

## Antigravity task

Read TRUST.md, web/src/review, both new root tests and the existing Shelter, Sponsor, challenge, storage, planner, receipt, navigation and methodology components. Work in the existing project. Keep the Vercel root web and existing environment settings. Preserve all unrelated edits and algorithms.

1. Integrate InvoiceReview into Shelter when reviewing a pending case. Map the real schema to {invoice,pet,shelter,category} strings. Never send this data to a server. Exclude the selected case by stable ID. Include historical funded cases still available locally and avoid double-counting them. Clearly distinguish archived or unavailable history. Keep exact duplicate, blank, malformed and existing flagged case protections. Do not weaken them to enable a demo. Reject references that normalize to empty on new input. No destructive migrations.

2. Keep new cases pending. For a similarity alert show the two records side by side on desktop and stacked on mobile. Use the component's plain-language reasons and show normalized matches first. Require explicit reviewer acknowledgment before allowing an otherwise valid flagged-by-similarity case to proceed through the existing approval workflow. Offer Leave pending and the existing flag/exclude action when appropriate. Never auto-approve, auto-reject or label a person fraudulent. Acknowledgment is ephemeral, tied to the selected case and current comparison set. Clear on any relevant edit, navigation, reset or cross-tab update. Recheck with fresh state inside the existing approval transaction and reject stale decisions. Never let acknowledgment override any current hard block. No new authentication claims.

3. Add a safe independent “Try invoice comparison” panel with two fictional fields prefilled CARE-70519 and CARE-70518, Luna, North, Care. Allow changing both references and the second shelter. Use screenInvoice and InvoiceReview. No ledger or storage writes. Show a live result for formatted match, one edit and clear. Keep it separate from approval and payment controls. Make it accessible by keyboard with labeled inputs, screen-reader status and no overflow at 360px.

4. Import checkReport from review/report.mjs. Before displaying a shared room summary or generating a report/card, check the current server state and computed summary. Handle malformed states safely before calling summary. If inconsistent, hide inaccurate totals, pause new confirmation/export and offer Refresh without deleting pending requests. If consistent, show the split, match remaining, pledge count and the text “Totals reconcile. Simulated pledges only.” Never claim identity verification. Retain the Step 15 backend, rate limits, replay handling, expiry and conflict checks. Show a clear 429 cooldown message and prevent automatic retries. Confirm the mocked tests exercise the existing handler. If integration paths differ adapt imports and mock to current contracts without weakening assertions. Do not stress-test production.

5. Add a concise Methodology section using the exact table and caveats in TRUST.md. Link TRUST.md in README. Correct any remaining local-only claim for shared challenges. Test the Step 16 direct URL /#/how-it-works#funding-costs on a fresh load and make it scroll and focus correctly if still needed. Preserve normal navigation. Keep one canonical PawBridge.ipynb. Compare the provided notebook to your existing one, back up custom edits outside Git, merge the new section without losing edits and tell the owner which notebook to import. Keep the original public notebook URL.

6. Add integration tests for self exclusion, duplicate blocking, unrelated cases, incomplete references, edit/reset invalidating acknowledgment, stale tabs, independent comparison with unchanged receipts, invalid reports, 429 and sponsor cap. Preserve planner and shared room behavior. Run the following from repository root. Report results, changed files and unavailable checks. Do not publish, push, deploy or modify Kaggle automatically.

    node test.mjs
    node check-quotes.mjs
    node test-fair.mjs
    node test-recommend.mjs
    node test-challenge.mjs
    node test-economics.mjs
    node test-review.mjs
    node test-accountability.mjs
    npm test --prefix web
    npm run lint --prefix web
    npm run build --prefix web

## Owner verification

From Shelter compare CARE-70519 against care / 70519, CARE-70518 and CARE-70587. Expect normalized, one-edit and no match. Change just the other shelter for CARE-70518 and the weaker alert should disappear. Check the planner and receipts are unchanged. Verify a shared room still accepts a simulated RM25 flat pledge under a fresh RM100 cap and shows RM50 total, RM75 remaining match, one pledge. Verify report after reload. Confirm the Methodology link opens the cost calculator on a fresh tab.

After passing, deploy the app. Save the updated notebook in the existing Kaggle project as an executed version. Confirm eight output files including review-fixtures.json. Recheck with the exported fixture. Preserve the prior seven outputs. This does not submit your Writeup.
