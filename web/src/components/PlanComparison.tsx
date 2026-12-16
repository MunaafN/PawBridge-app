import { AlertCircle, Check, Info, Scale, Sparkles, Timer } from 'lucide-react'
import type { AnimalCase } from '@/data/seedCases'
import type { ComputedPlan, StrategyKey } from '@/lib/planner'
import { Badge } from '@/components/ui/badge'
import { cn } from '@/lib/utils'

interface PlanComparisonProps {
  optimized: ComputedPlan
  earliest: ComputedPlan
  fair: ComputedPlan
  selectedStrategy: StrategyKey
  onSelectStrategy: (strategy: StrategyKey) => void
  eligibleCases: AnimalCase[]
  gift: number
  pool: number
  requiredCaseName: string | null
}

function getFairReasons(c: AnimalCase): string[] {
  const reasons: string[] = []
  const skips = c.eligibleSkips ?? 0
  if (c.daysLeft <= 2) {
    reasons.push('Approaching deadline (≤ 2 days)')
  }
  if (c.remainingRM >= 80) {
    reasons.push('Large funding requirement (≥ RM80)')
  }
  if (skips > 0) {
    reasons.push(`Previously overlooked (${skips} ${skips === 1 ? 'skip' : 'skips'})`)
  }
  return reasons
}

export function PlanComparison({
  optimized,
  earliest,
  fair,
  selectedStrategy,
  onSelectStrategy,
  eligibleCases,
  gift,
  pool,
  requiredCaseName,
}: PlanComparisonProps) {
  const plans: ComputedPlan[] = [optimized, earliest, fair]
  const combinedMax = gift + Math.min(gift, pool)
  const smallestEligible =
    eligibleCases.length > 0
      ? Math.min(...eligibleCases.map((c) => c.remainingRM))
      : 0

  const nothingFits =
    eligibleCases.length > 0 && plans.every((p) => p.quote.ids.length === 0)

  const minGiftNeeded =
    smallestEligible > 0
      ? Math.max(1, smallestEligible - Math.min(pool, Math.floor(smallestEligible / 2)))
      : 0

  return (
    <section aria-labelledby="plan-comparison-heading" className="space-y-4">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2
            id="plan-comparison-heading"
            className="font-display text-xl font-semibold text-[#1A2420] sm:text-2xl"
          >
            Compare allocation plans
          </h2>
          <p className="text-sm text-[#4B5952]">
            {requiredCaseName
              ? `Filtered to require ${requiredCaseName}'s bill only.`
              : 'Side-by-side comparison using the exact same open bills, gift ceiling, and sponsor pool.'}
          </p>
        </div>

        <Badge variant="neutral" className="w-fit">
          Max combined budget: RM{combinedMax}
        </Badge>
      </div>

      {nothingFits && (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-lg border border-[#F59E0B]/50 bg-[#FEF3C7]/70 p-4 text-sm text-[#1A2420]"
        >
          <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-[#B45309]" />
          <div className="space-y-1">
            <p className="font-semibold text-[#92400E]">
              No eligible bill fits within RM{combinedMax} (RM{gift} gift + up to RM{Math.min(gift, pool)} match).
            </p>
            <p className="text-xs text-[#4B5952]">
              The smallest {requiredCaseName ? 'required' : 'eligible'} bill is{' '}
              <span className="font-mono-code font-semibold text-[#1A2420]">
                RM{smallestEligible}
              </span>
              . Increase your gift ceiling to at least{' '}
              <span className="font-mono-code font-semibold text-[#1B4332]">
                RM{minGiftNeeded}
              </span>{' '}
              (with your current RM{pool} sponsor pool) or raise the demo sponsor balance so a bill can be completed. Spare money is never silently allocated.
            </p>
          </div>
        </div>
      )}

      <div
        className="grid grid-cols-1 gap-4 lg:grid-cols-3"
        aria-live="polite"
        aria-atomic="false"
      >
        {plans.map((plan) => {
          const isSelected = selectedStrategy === plan.strategy
          const isOptimized = plan.strategy === 'optimized'
          const isFair = plan.strategy === 'fair'
          const hasBills = plan.cases.length > 0

          return (
            <button
              key={plan.strategy}
              type="button"
              onClick={() => onSelectStrategy(plan.strategy)}
              aria-pressed={isSelected}
              className={cn(
                'flex w-full flex-col justify-between rounded-lg border p-5 text-left transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B4332] focus-visible:ring-offset-2 focus-visible:ring-offset-[#FAF7F2] cursor-pointer',
                isSelected
                  ? 'border-[#1B4332] bg-white ring-2 ring-[#1B4332]/20'
                  : 'border-[#E4DDD0] bg-white/80 hover:border-[#CFC5B4] hover:bg-white',
              )}
            >
              <div className="w-full">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span
                      className={cn(
                        'inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md',
                        isOptimized
                          ? 'bg-[#E8F0EB] text-[#1B4332]'
                          : isFair
                            ? 'bg-[#F3EDE2] text-[#1B4332]'
                            : 'bg-[#FEF3C7] text-[#B45309]',
                      )}
                    >
                      {isOptimized ? (
                        <Sparkles className="h-4 w-4" />
                      ) : isFair ? (
                        <Scale className="h-4 w-4" />
                      ) : (
                        <Timer className="h-4 w-4" />
                      )}
                    </span>
                    <div>
                      <h3 className="font-display text-base font-semibold text-[#1A2420]">
                        {plan.label}
                      </h3>
                      <p className="text-xs text-[#4B5952]">
                        {isOptimized
                          ? '0/1 knapsack maximizing deadline score'
                          : isFair
                            ? 'Protects ≤2d bills, then weights RM80+ & skips'
                            : 'Greedy by shortest days remaining'}
                      </p>
                    </div>
                  </div>

                  <span
                    className={cn(
                      'inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full border text-xs font-semibold',
                      isSelected
                        ? 'border-[#1B4332] bg-[#1B4332] text-white'
                        : 'border-[#CFC5B4] bg-white text-transparent',
                    )}
                    aria-hidden="true"
                  >
                    <Check className="h-3.5 w-3.5" />
                  </span>
                </div>

                <div className="mt-4 rounded-md border border-[#E4DDD0] bg-[#FAF7F2] p-3">
                  <div className="mb-2 flex items-center justify-between text-xs font-medium text-[#4B5952]">
                    <span>
                      {plan.cases.length} {plan.cases.length === 1 ? 'bill' : 'bills'} completed
                    </span>
                    <span>
                      {plan.totalPoints} {plan.totalPoints === 1 ? 'deadline pt' : 'deadline pts'}
                    </span>
                  </div>

                  {hasBills ? (
                    <ul className="space-y-2">
                      {plan.cases.map((c) => {
                        const fairReasons = isFair ? getFairReasons(c) : []
                        return (
                          <li key={c.id} className="space-y-1 text-sm text-[#1A2420]">
                            <div className="flex items-center justify-between">
                              <span className="font-medium">
                                {c.name}{' '}
                                <span className="text-xs font-normal text-[#4B5952]">
                                  ({c.daysLeft}d left)
                                </span>
                              </span>
                              <span className="font-mono-code tabular-nums font-medium">
                                RM{c.remainingRM}
                              </span>
                            </div>
                            {fairReasons.length > 0 && (
                              <div className="flex flex-wrap gap-1">
                                {fairReasons.map((reason) => (
                                  <span
                                    key={reason}
                                    className="rounded bg-[#E8F0EB] px-1.5 py-0.5 text-[10px] font-medium text-[#1B4332]"
                                  >
                                    {reason}
                                  </span>
                                ))}
                              </div>
                            )}
                          </li>
                        )
                      })}
                    </ul>
                  ) : (
                    <p className="text-xs text-[#6E7B74]">
                      No full bill fits within the current budget.
                    </p>
                  )}
                </div>
              </div>

              <dl className="mt-4 grid w-full grid-cols-2 gap-2 border-t border-[#E4DDD0] pt-3 text-xs">
                <div>
                  <dt className="text-[#4B5952]">Itemized total</dt>
                  <dd className="font-mono-code tabular-nums mt-0.5 text-sm font-semibold text-[#1A2420]">
                    RM{plan.quote.total}
                  </dd>
                </div>
                <div>
                  <dt className="text-[#4B5952]">Donor share</dt>
                  <dd className="font-mono-code tabular-nums mt-0.5 text-sm font-semibold text-[#1B4332]">
                    RM{plan.quote.donor}
                  </dd>
                </div>
                <div>
                  <dt className="text-[#4B5952]">Sponsor share</dt>
                  <dd className="font-mono-code tabular-nums mt-0.5 text-sm font-semibold text-[#B45309]">
                    RM{plan.quote.match}
                  </dd>
                </div>
                <div>
                  <dt className="text-[#4B5952]">Unused gift</dt>
                  <dd className="font-mono-code tabular-nums mt-0.5 text-sm font-semibold text-[#4B5952]">
                    RM{plan.quote.unused}
                  </dd>
                </div>
              </dl>
            </button>
          )
        })}
      </div>

      {/* Plain-language explanation of 4/2/1 weights and Fair Funding */}
      <div className="rounded-lg border border-[#E4DDD0] bg-[#F3EDE2]/65 p-4 text-xs text-[#4B5952]">
        <div className="flex items-start gap-2.5">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#1B4332]" />
          <div className="space-y-1.5">
            <p className="font-semibold text-[#1A2420]">
              How deadline weights &amp; Fair Funding work
            </p>
            <p>
              Each completed bill earns <strong className="text-[#1A2420]">4 points</strong> if due within 2 days,{' '}
              <strong className="text-[#1A2420]">2 points</strong> if due within 7 days, or{' '}
              <strong className="text-[#1A2420]">1 point</strong> otherwise. Ties in points are broken by lower total spend, then stable list order.{' '}
              <strong className="text-[#1A2420]">
                Scores refer only to deadlines, never medical priority or clinical severity.
              </strong>
            </p>
            <p>
              <strong className="text-[#1A2420]">Fair Funding (optional):</strong> First cover as many bills due within two days as possible. Then give extra weight to bills of RM80 or more and bills skipped on earlier gifts. A skip means individually affordable but left out of a confirmed unrestricted gift in this browser. Adjusted score = deadline points + 1 for RM80+ + up to 3 eligible skips per bill, with higher spend breaking ties. This is a policy option with no claim of guaranteed fairness or clinical priority.
            </p>
          </div>
        </div>
      </div>
    </section>
  )
}
