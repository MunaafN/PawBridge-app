# PawBridge | What can RM20 finish today?

[Try the live planner](https://pawbridge-app-woad.vercel.app/) · [Public notebook](https://www.kaggle.com/code/munaafnadeem/pawbridge-intelligent-rescue-fund-allocation) · [Source and tests](https://github.com/MunaafN/PawBridge-app)

A shelter has a RM35 blood test and antibiotic bill for Milo due tomorrow. Luna and Pepper each need RM20 within two days. A donor can give RM20 and a sponsor can match up to RM20. The donor can cover Milo first or finish two other bills. PawBridge puts that choice in front of the donor before they confirm.

RM means Malaysian ringgit. All invoices, animals, balances and transactions in this demonstration are fictional. The portraits are AI-generated. The site does not contact the live PetFinder.my service.

## Try changing the sponsor balance

Open the planner in a fresh session and choose **Plan a Gift**, then **Compare Plans**. The optimizer selects Luna and Pepper for RM40. Earliest Deadline selects Milo for RM35. The sponsor contributes up to half of the selected total, rounded down to a whole ringgit and capped by the available balance. For Milo, that means RM17 from the sponsor, RM18 from the donor and RM2 of unused gift capacity.

Set the sponsor balance to zero. The same RM20 gift now finishes one bill. Try RM31 from the donor and RM9 from the sponsor. The optimizer can cover both RM20 bills again. A donor can also pick a particular pet and inspect the itemized expense.

## How the decision works

The planner uses a 0/1 knapsack algorithm. Each approved bill is included once or left out. Bills due within two days receive four points, those due in three to seven days receive two, and later bills receive one. The optimizer maximizes total points, breaking score ties in favor of lower spending. Deadlines are a policy choice. They do not measure medical severity.

On 1,000 simulated 12-bill boards with gaps of RM5–120, the optimizer averaged 6.217 points against 6.108 for points per ringgit, 5.753 for earliest deadline and 5.253 for smallest bill. Earliest Deadline completed more bills due within two days on average, 0.810 versus 0.751. This is why donors can choose either plan. Fair Funding prioritizes the number of urgent bills and then gives additional weight to larger and repeatedly skipped bills.

For an independent implementation check, the notebook evaluated all 128,000 subsets across 500 eight-bill cases. The optimizer matched the best score and minimum spend in every case. This verifies the calculation under the chosen rules. It cannot tell us which policy shelters prefer.

## Helping a donor find a bill

A separate model learns to order individually affordable bills from 11,093 simulated preference pairs. The browser uses the notebook’s exported weights. Recent choices are optional. With no preference or history, the app starts with deadlines.

On 906 eligible held-out simulated sessions out of 1,000 in the mixed scenario, the ranking score NDCG@3 was 0.5615 without history, compared with 0.5427 for explicit preferences plus deadlines and 0.3477 for deadlines alone. This metric gives more credit when favored options appear near the top. The training and test simulations share assumptions, so actual donor choices could differ.

Only the dog and cat proportions came from 14,993 historical adoption profiles. In 2,000 simulated searches using that mix, a preferred species appeared in the top three 87.25% of the time versus 82.05% for deadline order. A simpler preference-first rule also achieved 87.25%. Urgent coverage fell from 44.65% to 41%. The experiment under **How It Works → Model robustness and validation** lets reviewers explore reserving an urgent position. This experiment does not change the default ranking.

## Who would pay and who would receive funds?

A donor could cover an itemized expense within a personal limit. A sponsor could offer a capped matching budget in exchange for an aggregate report showing what it helped cover. Community challenges let groups pool simulated gifts toward RM200 of care or meals. Their budgets are separate from the planner. Practice stays in memory. Shared rooms use temporary server storage.

The demo checks invoice references for possible duplicates, leaves questionable cases for human review and checks shared pledge updates for repeats, stale versions and excessive requests. These checks cannot verify a clinic or prevent every abuse.

In a real pilot, a shelter would submit an invoice for independent review. A server would reserve the bill and sponsor amount, a payment provider would collect the donor share, and the operator would reconcile payment before releasing funds once to a verified clinic or shelter. Expired reservations, disputes and refunds would need explicit handling. These payment and verification steps are simulated today.

## Monthly costs per 1,000 active users

An illustrative pilot assumes 20 gifts of RM20 and RM200 in sponsor matching, giving RM600 gross. Hosting is budgeted at RM90. The browser ranks bills locally with RM0 in paid model calls. At 3% plus RM0.50 per gift, processing costs RM22. Allowing RM50 for support leaves RM438 after modeled costs. Without a sponsor the same gifts leave RM238. With five gifts and no sponsor the model shows a RM45.50 shortfall.

These are scenarios, not commitments or observed revenue. Acquisition, extra verification, storage overages and refunds could change the result. A pilot should measure verified payouts, disputes, costs and completed gifts before claiming fundraising impact.

## What was tested

The public repository includes the browser implementation, 600 Python-to-JavaScript quote comparisons and automated checks at four screen widths. Before the benchmark display correction, the Step 23 local Lighthouse medians were 96 for mobile performance, 82 for desktop performance and 100 for automated accessibility on both. Independent donor usability and real shelter outcomes remain unmeasured.
