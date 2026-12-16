# PawBridge • What a reviewer can establish

All cases, approvals, invoices, pledges and balances in this prototype are fictional. Never submit personal or bank information. A volunteer can compare references against this browser's records. No clinic, charity or identity is authenticated.

## Review order

1. Keep exact-duplicate validation. Compare formatted references first. “CARE-70519” and “care / 70519” reduce to the same key. Compare issuers because two providers can share numbering.
2. Show one-character differences separately for references of at least six normalized characters when pet, shelter and expense category match. A different number can represent a second visit. Check issuer, date and service independently. Leave the bill pending if uncertain.
3. A clear search can miss two changes, a spelling difference in a name, or a record in another browser. The signal never proves fraud or confirms authenticity. Manual review is simulated. A pilot needs authenticated reviewers, evidence controls, an appeal route and a durable audit trail.

## Synthetic workload per 1,000 incoming cases

| Planted repeats | Rule | Caught | Distinct bills flagged | Missed | Precision | Recall |
|---:|---|---:|---:|---:|---:|---:|
| 50 | Literal | 7 | 0 | 43 | 100% | 14% |
| 50 | Normalized | 21 | 5 | 29 | 80.8% | 42% |
| 50 | Assisted | 43 | 13 | 7 | 76.8% | 86% |
| 10 | Literal | 2 | 0 | 8 | 100% | 20% |
| 10 | Normalized | 6 | 2 | 4 | 75% | 60% |
| 10 | Assisted | 7 | 13 | 3 | 35% | 70% |

These seeded scenarios deliberately create collisions and edits. The results measure rule behavior under those assumptions. They cannot predict real fraud rates. With ten planted repeats, expanding from normalized to assisted screening adds twelve reviews for one more true repeat. Show weaker matches below stronger ones. Measure real review time and independently sample unflagged cases before considering a pilot.

## Shared sponsor rooms

A room has an independent capped pool. Anyone with its link can simulate pledges. The server computes accepted amounts, rejects stale confirmations, uses request identifiers for safe retries and sets temporary rate limits. Basic rate limits reduce repetitive requests but cannot prove that visitors are distinct people. Shared networks may hit the same limit. No real payment, sponsor identity or fund custody is verified. Temporary room records are scheduled for deletion approximately 24 hours after the scheduled end. Check current implementation when changing retention.

Aggregate reports compare sponsor used plus remaining with the cap and reconcile the three bills with total funding. These are internal checks. Consistent numbers cannot authenticate a transaction. Shared reports must exclude private request identifiers, personal information and raw logs. Do not expose the simulated room ledger or the Redis credential.

## Reproduce locally

Run the notebook, place review-fixtures.json next to test-review.mjs and run node test-review.mjs. Run node test-accountability.mjs using the existing injected mock database interface. Neither test requires production traffic or live secrets. Mock behavior cannot establish actual database atomicity, timeouts, IP attribution or rate-limit expiry.
