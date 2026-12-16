# Who pays for a month of PawBridge?

PawBridge is a simulation. No cards are charged, funds held or payouts made. Each figure below is a scenario assumption. There are no observed donor conversion rates, sponsor commitments, invoices or production operating bills.

## Per 1,000 monthly active users

One personal demonstration could have zero incremental hosting expense where free-plan eligibility and quotas allow. For an organizational pilot we budget one [Vercel Pro seat](https://vercel.com/pricing) at US$20 per month at an illustrative RM4.50 per dollar. That is RM90 total or RM0.09 per active user. Inference adds RM0 in paid model calls because scoring runs in the browser. No GPUs or remote model endpoints are budgeted. The pilot operator covers hosting and administration separately. Recheck vendor pricing, exchange rates and terms before launch.

Assume 1,000 people open shared rooms twice each, 100 rooms are created and 20 pledges succeed. That implies 2,120 API requests. The Step 15 handler makes approximately two Redis REST calls per read and three per successful creation or pledge, or 4,360 calls. A tenfold load would mean 43,600 calls. These estimates exclude retries, background refreshes, abuse and static assets. Calls and billable commands can differ, especially with scripting. Budget RM0 database only if within [Upstash Free](https://upstash.com/pricing/redis) limits including 500,000 monthly commands, storage and bandwidth. Check actual vendor counters, origin traffic, function compute and limits before extrapolating. No overages assumed.

Assume each donor makes one RM20 gift, with processing at 3% plus RM0.50 per gift and RM50 monthly review/support. These are placeholders. A prepaid sponsor matches eligible donations 1:1 until the aggregate monthly cap runs out. Assume enough eligible expenses and no sponsor transfer fee. The sponsor receives an aggregate impact report. Matching consumes sponsor resources. It does not measure extra gifts caused by the product.

| Donors | Gifts | Sponsor used | Costs | Balance |
|---:|---:|---:|---:|---:|
| 5 | RM100 | RM0 | RM145.50 | −RM45.50 |
| 20 | RM400 | RM0 | RM162 | RM238 |
| 20 | RM400 | RM200 | RM162 | RM438 |
| 50 | RM1,000 | RM200 | RM195 | RM1,005 |

The balance compares resources with costs. It is neither a confirmed payout nor permission to deduct expenses from restricted gifts. In the default case, four donors cover modeled costs with the match and eight without. The cost of acquiring donors, refunds, chargebacks, taxes, verification beyond the assumed allowance and outages could change the result.

## How a pilot would move funds

A verified shelter or independent rescuer would submit an invoice. A reviewer would confirm the provider, amount and duplicate status. A server would reserve bill capacity and sponsor funds before payment. Only a reconciled provider confirmation would authorize one payout to a verified shelter or care provider. Failed or expired payments would release reservations. Disputes would pause settlement for review. Reconcile refunds and publish aggregate results. Authentication, provider verification, payment reconciliation, settlement and dispute handling remain proposed. Existing temporary shared rooms and browser receipts cannot secure real funds.

Measure completed gifts per active user, eligible match utilization, provider-confirmed payouts, disputed amounts, moderation minutes and actual monthly hosting bills. Compare matched and unmatched groups under an approved pilot before attributing donor behavior to the matching design.
