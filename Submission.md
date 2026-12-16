# PawBridge | Draft for Kaggle
Edit after implementing and testing. Replace every bracket. Remove any feature that did not ship.

## What can RM20 finish today?
A shelter has three outstanding expenses. One needs RM35 tomorrow. Two others need RM20 each within two days. With RM20 from a donor and up to RM20 from a sponsor, which bills should we finish? PawBridge lets a donor compare both answers and see exactly where the money would go before confirming.

[Live demo] • [GitHub] • [Kaggle Notebook] • [YouTube]

## How funding works
A sponsor would commit a capped matching pool in exchange for an aggregate report of completed expenses and optional recognition. Donors choose their own ceiling. For each proposed total the sponsor contributes up to half, rounded down to whole ringgit and limited by the available balance. The donor covers the rest. Unused capacity stays with both parties. All cases, approvals, sponsors, payments and settlements in this demo are simulated. [Describe tested workflow.]

In a pilot, a shelter would submit an invoice and payout details for independent review. A payment provider would collect the approved donor amount. A server would reserve the match and outstanding balances atomically, reconcile confirmed payments and release funds to the verified shelter or care provider. Failed payments would release reservations. Before real use we would require authenticated roles, duplicate invoice checks across shelters, rate limits, one settlement per transaction ID, refund handling and an audit trail. Local demo state can be edited and cannot secure real funds.

## How we tested the decision
We use a 0/1 knapsack model. Each completed expense earns four points if due within two days, two if due within a week, otherwise one. These weights express a policy choice. We prefer the lower spend at equal points. We compared three greedy alternatives using the same inputs and checked optimality against exhaustive enumeration on 30 small instances.

In 1,000 fictional scenarios with 12 bills and RM5–120 gaps, the planner averaged 6.217 points versus 6.108 for points per ringgit, 5.753 for earliest deadline and 5.253 for smallest gap. It beat the strongest of those averages by about 1.8%. With gaps up to RM250, the corresponding planner and ratio scores were 3.944 and 3.858.

The objective rewards its own priorities. Earliest first funded more bills due within two days (0.810 versus 0.751 per scenario) and more large bills. Smallest first completed more bills overall. We therefore offer donor choice. High-cost cases may repeatedly lose out. A pilot should monitor waiting time by gap size and allow dedicated campaigns. These simulations cannot establish donor uptake or animal outcomes.

## Monthly economics per 1,000 active users
[Verify hosting plan, date, traffic and monthly RM cost H.] Computation runs locally with no paid inference requests. For illustration, if 2% complete one RM20 gift, donors contribute RM400. With an available RM200 pool fully used, gross funding is RM600. At 0.5% with no sponsor the figure is RM100. Subtract H from each before processing, verification and support costs. Sponsor money is separately funded. No conversion rate or sponsorship has been observed. [Add measured usability evidence and actual limitations.]
