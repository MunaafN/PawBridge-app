import { useState } from 'react'
import {
  AlertCircle,
  ArrowRight,
  ChevronDown,
  FileText,
  Info,
  Lock,
  Pin,
  RotateCcw,
  SlidersHorizontal,
  X,
} from 'lucide-react'
import type { AnimalCase } from '@/data/seedCases'
import type { ComputedPlan, StrategyKey } from '@/lib/planner'
import type { Preference14, RecommendedBill } from '@/lib/recommendations'
import { AnimalIllustration } from '@/components/AnimalIllustration'
import { FundingBreakdownChart } from '@/components/DeferredViews'
import { PlanComparison } from '@/components/PlanComparison'
import { RecommendationPanel } from '@/components/RecommendationPanel'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { cn } from '@/lib/utils'

const SPRITE_POSITIONS: Record<string, string> = {
  'case-milo': '0% 0%',
  'case-luna': '100% 0%',
  'case-pepper': '0% 100%',
}

const STRATEGY_DESCRIPTIONS: Record<StrategyKey, string> = {
  optimized: 'Finds the combination with the highest deadline score within your budget.',
  earliest: 'Considers bills with the nearest deadlines first.',
  fair: 'Considers urgency, larger bills and previously skipped eligible cases.',
}

interface PlannerWorkspaceProps {
  giftInput: string
  poolInput: string
  giftError: string | null
  poolError: string | null
  giftValue: number | null
  poolValue: number | null
  inputsValid: boolean
  hasConfirmedOnce: boolean
  openCases: AnimalCase[]
  eligibleCases: AnimalCase[]
  requiredCaseId: string | null
  requiredCase: AnimalCase | null
  optimizedPlan: ComputedPlan
  earliestPlan: ComputedPlan
  fairPlan: ComputedPlan
  activePlan: ComputedPlan
  selectedStrategy: StrategyKey
  showReset: boolean
  recOpen: boolean
  preferences: Preference14
  optInHistory: boolean
  historyCount: number
  recommendations: RecommendedBill[]
  isDeadlineFallback: boolean
  onGiftChange: (val: string) => void
  onPoolChange: (val: string) => void
  onSelectStrategy: (strategy: StrategyKey) => void
  onToggleRequire: (caseId: string) => void
  onOpenInvoice: (pet: AnimalCase) => void
  onReviewGift: () => void
  onResetDemo: () => void
  onToggleRecOpen: () => void
  onChangePreferences: (next: Preference14) => void
  onToggleOptInHistory: (next: boolean) => void
  onClearPreferencesAndHistory: () => void
  onReviewRecommendedBill: (pet: AnimalCase) => void
  onOpenUrgentExperiment: () => void
  onOpenMethodology: () => void
}

export function PlannerWorkspace({
  giftInput,
  poolInput,
  giftError,
  poolError,
  giftValue,
  poolValue,
  inputsValid,
  hasConfirmedOnce,
  openCases,
  eligibleCases,
  requiredCaseId,
  requiredCase,
  optimizedPlan,
  earliestPlan,
  fairPlan,
  activePlan,
  selectedStrategy,
  showReset,
  recOpen,
  preferences,
  optInHistory,
  historyCount,
  recommendations,
  isDeadlineFallback,
  onGiftChange,
  onPoolChange,
  onSelectStrategy,
  onToggleRequire,
  onOpenInvoice,
  onReviewGift,
  onResetDemo,
  onToggleRecOpen,
  onChangePreferences,
  onToggleOptInHistory,
  onClearPreferencesAndHistory,
  onReviewRecommendedBill,
  onOpenUrgentExperiment,
  onOpenMethodology,
}: PlannerWorkspaceProps) {
  const [compareExpanded, setCompareExpanded] = useState(false)
  const [chartExpanded, setChartExpanded] = useState(false)
  const [whyOpen, setWhyOpen] = useState(false)
  const [specificPetOpen, setSpecificPetOpen] = useState(Boolean(requiredCaseId))

  const plans = [optimizedPlan, earliestPlan, fairPlan]
  const safeGift = giftValue ?? 0
  const safePool = poolValue ?? 0
  const combinedMax = safeGift + Math.min(safeGift, safePool)
  const nothingFits = inputsValid && eligibleCases.length > 0 && activePlan.cases.length === 0
  const smallestEligible =
    eligibleCases.length > 0 ? Math.min(...eligibleCases.map((c) => c.remainingRM)) : 0
  const minGiftNeeded =
    smallestEligible > 0
      ? Math.max(1, smallestEligible - Math.min(safePool, Math.floor(smallestEligible / 2)))
      : 0

  return (
    <div className="pb-view-transition space-y-10">
      {/* Workspace Header */}
      <div className="flex flex-col justify-between gap-4 border-b border-[#E4E8E3] pb-6 sm:flex-row sm:items-end">
        <div className="space-y-1.5">
          <Badge variant="amber">Simulation • no money moves</Badge>
          <h1 id="budget-inputs-heading" tabIndex={-1} className="pb-page-title text-[#192E26]">
            Plan your gift
          </h1>
          <p className="max-w-2xl text-sm text-[#52635C] sm:text-base">
            See which care bills your gift and a sponsor can finish together.
          </p>
        </div>

        {showReset && (
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onResetDemo}
            className="w-fit rounded-xl border-[#CBD4CE] bg-white"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            Reset Demo
          </Button>
        )}
      </div>

      {/* Main Two-Column Allocation Workspace */}
      <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
        {/* LEFT COLUMN: Gift Settings, Sponsor Balance, Preferences, Specific Pet */}
        <div className="space-y-6 lg:col-span-5">
          {/* Section 1: Gift Limit */}
          <div
            className="rounded-2xl border border-[#E4E8E3] bg-white p-5 space-y-4"
          >
            <div>
              <label
                htmlFor="gift-ceiling-input"
                className="block font-display text-lg font-semibold text-[#192E26]"
              >
                Your gift limit (RM)
              </label>
              <p className="mt-0.5 text-xs text-[#52635C]">
                Whole RM between 1 and 1,000. Unused capacity is never spent silently.
              </p>
            </div>

            <div className="relative">
              <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-base font-semibold text-[#52635C]">
                RM
              </span>
              <Input
                id="gift-ceiling-input"
                type="number"
                inputMode="numeric"
                min={1}
                max={1000}
                step={1}
                value={giftInput}
                onChange={(e) => onGiftChange(e.target.value)}
                aria-invalid={Boolean(giftError)}
                aria-describedby={giftError ? 'gift-ceiling-error' : undefined}
                className="h-12 rounded-xl border-[#CBD4CE] pl-12 text-lg font-bold tabular-nums text-[#192E26]"
              />
            </div>

            {giftError && (
              <p id="gift-ceiling-error" role="alert" className="text-xs font-medium text-[#A52E2D]">
                {giftError}
              </p>
            )}

            <div className="flex flex-wrap gap-2" role="group" aria-label="Quick gift amounts">
              {[10, 20, 50, 100].map((amt) => (
                <button
                  key={amt}
                  type="button"
                  aria-pressed={giftInput === String(amt)}
                  onClick={() => onGiftChange(String(amt))}
                  className={cn(
                    'min-h-[36px] cursor-pointer rounded-xl border px-3 text-xs font-semibold tabular-nums transition-colors',
                    giftInput === String(amt)
                      ? 'border-[#174C3C] bg-[#174C3C] text-white'
                      : 'border-[#CBD4CE] bg-[#FCFAF5] text-[#192E26] hover:bg-[#E5F0E8]',
                  )}
                >
                  RM{amt}
                </button>
              ))}
            </div>
          </div>

          {/* Section 2: Sponsor Balance */}
          <div
            className="rounded-2xl border border-[#E4E8E3] bg-white p-5 space-y-3"
          >
            <div className="flex items-start justify-between gap-2">
              <div>
                <label
                  htmlFor="sponsor-pool-input"
                  className="block font-display text-lg font-semibold text-[#192E26]"
                >
                  Simulated sponsor balance (RM)
                </label>
                <p className="mt-0.5 text-xs text-[#52635C]">
                  Matches up to 50% of completed bills while demo balance lasts.
                </p>
              </div>
              {hasConfirmedOnce && (
                <Badge variant="amber" className="shrink-0">
                  <Lock className="h-3 w-3" aria-hidden="true" />
                  Locked
                </Badge>
              )}
            </div>

            <div className="relative">
              <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-base font-semibold text-[#52635C]">
                RM
              </span>
              <Input
                id="sponsor-pool-input"
                type="number"
                inputMode="numeric"
                min={0}
                max={1000}
                step={1}
                disabled={hasConfirmedOnce}
                value={poolInput}
                onChange={(e) => onPoolChange(e.target.value)}
                aria-invalid={Boolean(poolError)}
                aria-describedby={poolError ? 'sponsor-pool-error' : undefined}
                className="h-12 rounded-xl border-[#CBD4CE] pl-12 text-lg font-bold tabular-nums text-[#192E26]"
              />
            </div>

            {poolError && (
              <p id="sponsor-pool-error" role="alert" className="text-xs font-medium text-[#A52E2D]">
                {poolError}
              </p>
            )}
          </div>
          <RecommendationPanel
            isOpen={recOpen}
            onToggleOpen={onToggleRecOpen}
            inputsValid={inputsValid}
            gift={giftValue}
            pool={poolValue}
            requiredCaseId={requiredCaseId}
            onClearRestriction={() => requiredCaseId && onToggleRequire(requiredCaseId)}
            preferences={preferences}
            onChangePreferences={onChangePreferences}
            optInHistory={optInHistory}
            onToggleOptInHistory={onToggleOptInHistory}
            historyCount={historyCount}
            onClearPreferencesAndHistory={onClearPreferencesAndHistory}
            recommendations={recommendations}
            isDeadlineFallback={isDeadlineFallback}
            onReviewBill={onReviewRecommendedBill}
            onOpenUrgentExperiment={onOpenUrgentExperiment}
          />

          {/* Section 4: Choose a Specific Pet (Optional Restriction) */}
          <section className="rounded-2xl border border-[#E4E8E3] bg-white">
            <button
              type="button"
              aria-expanded={specificPetOpen}
              onClick={() => setSpecificPetOpen((v) => !v)}
              className="flex w-full cursor-pointer items-center justify-between gap-3 p-4 text-left hover:bg-[#FCFAF5] sm:px-5"
            >
              <div className="flex items-center gap-2.5">
                <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#F7F2E8] text-[#174C3C]">
                  <Pin className="h-4 w-4" aria-hidden="true" />
                </span>
                <div>
                  <h2 className="font-display text-base font-semibold text-[#192E26]">
                    Choose a specific pet
                  </h2>
                  <p className="text-xs text-[#52635C]">
                    {requiredCase
                      ? `Restricted to ${requiredCase.name}'s bill only.`
                      : 'Optional: restrict the planner to one open bill.'}
                  </p>
                </div>
              </div>
              <ChevronDown
                className={cn('h-4 w-4 text-[#52635C] transition-transform', specificPetOpen && 'rotate-180')}
                aria-hidden="true"
              />
            </button>

            {specificPetOpen && (
              <div className="border-t border-[#E4E8E3] p-4 space-y-2.5 sm:px-5">
                {requiredCase && (
                  <button
                    type="button"
                    onClick={() => onToggleRequire(requiredCase.id)}
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-[#FEF6E4] px-3 py-1.5 text-xs font-semibold text-[#784905] hover:bg-[#F7F2E8]"
                  >
                    <X className="h-3.5 w-3.5" aria-hidden="true" />
                    Clear restriction ({requiredCase.name})
                  </button>
                )}

                {openCases.length === 0 ? (
                  <p className="text-xs text-[#52635C]">No open bills available.</p>
                ) : (
                  <div className="space-y-2">
                    {openCases.map((pet) => {
                      const isReq = requiredCaseId === pet.id
                      return (
                        <div
                          key={pet.id}
                          className={cn(
                            'flex items-center justify-between gap-2 rounded-xl border p-3 text-xs',
                            isReq ? 'border-[#174C3C] bg-[#F0F7F2]' : 'border-[#E4E8E3] bg-[#FCFAF5]',
                          )}
                        >
                          <div className="min-w-0">
                            <p className="font-semibold text-[#192E26]">
                              {pet.name} • RM{pet.remainingRM}
                              {(pet.eligibleSkips ?? 0) > 0 && (
                                <span className="ml-2 rounded-full bg-[#FEF6E4] px-2 py-0.5 text-[10px] font-semibold text-[#784905]">
                                  {pet.eligibleSkips} eligible {pet.eligibleSkips === 1 ? 'skip' : 'skips'}
                                </span>
                              )}
                            </p>
                            <p className="truncate text-[#52635C]">
                              {pet.expense} ({pet.daysLeft} {pet.daysLeft === 1 ? 'day' : 'days'} left)
                            </p>
                          </div>
                          <div className="flex shrink-0 items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => onOpenInvoice(pet)}
                              aria-label={`View invoice for ${pet.name}`}
                              className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-[#CBD4CE] bg-white text-[#192E26] hover:bg-[#F7F2E8]"
                            >
                              <FileText className="h-3.5 w-3.5" aria-hidden="true" />
                            </button>
                            <button
                              type="button"
                              aria-pressed={isReq}
                              onClick={() => onToggleRequire(pet.id)}
                              className={cn(
                                'min-h-[32px] cursor-pointer rounded-lg border px-2.5 text-xs font-semibold transition-colors',
                                isReq
                                  ? 'border-[#174C3C] bg-[#174C3C] text-white'
                                  : 'border-[#CBD4CE] bg-white text-[#192E26] hover:bg-[#E5F0E8]',
                              )}
                            >
                              {isReq ? 'Required' : 'Require'}
                            </button>
                          </div>
                        </div>
                      )
                    })}
                  </div>
                )}
              </div>
            )}
          </section>
        </div>

        {/* RIGHT COLUMN: Live Allocation Summary + Strategy Switcher + Compare Plans */}
        <div className="space-y-6 lg:sticky lg:top-20 lg:col-span-7">
          <section
            aria-labelledby="allocation-summary-heading"
            className="rounded-3xl border border-[#174C3C]/25 bg-[#F0F7F2] p-6 sm:p-7 space-y-6"
          >
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h2 id="allocation-summary-heading" className="pb-card-title text-[#192E26]">
                  Recommended allocation
                </h2>
                <p className="mt-0.5 text-xs text-[#52635C]">
                  {STRATEGY_DESCRIPTIONS[selectedStrategy]}
                </p>
              </div>
              {inputsValid && (
                <Badge variant="default" className="bg-white text-[#174C3C]">
                  Max combined: RM{combinedMax}
                </Badge>
              )}
            </div>

            {/* Segmented Strategy Selector */}
            <div
              role="group"
              aria-label="Allocation strategy"
              className="grid grid-cols-1 gap-2 rounded-2xl border border-[#CBD4CE] bg-white p-1.5 sm:grid-cols-3"
            >
              {plans.map((p) => {
                const active = p.strategy === selectedStrategy
                return (
                  <button
                    key={p.strategy}
                    type="button"
                    aria-pressed={active}
                    onClick={() => onSelectStrategy(p.strategy)}
                    className={cn(
                      'min-h-[42px] cursor-pointer rounded-xl px-3 py-2 text-center text-xs font-semibold transition-colors sm:text-sm',
                      active
                        ? 'bg-[#174C3C] text-white'
                        : 'text-[#192E26] hover:bg-[#F0F7F2]',
                    )}
                  >
                    {p.label}
                  </button>
                )
              })}
            </div>

            {/* Live Allocation Numbers or Empty/Error State */}
            {!inputsValid ? (
              <div role="alert" className="rounded-2xl border border-[#A52E2D]/30 bg-white p-5 text-sm text-[#A52E2D]">
                Enter valid whole RM values for your gift limit and sponsor balance to view a plan.
              </div>
            ) : eligibleCases.length === 0 ? (
              <div className="rounded-2xl border border-[#E4E8E3] bg-white p-5 text-sm text-[#52635C]">
                No eligible open bills are available right now. Check Receipts or approve a case in the Shelter Dashboard.
              </div>
            ) : nothingFits ? (
              <div role="alert" className="rounded-2xl border border-[#F2BC65] bg-[#FEF6E4] p-5 space-y-2 text-sm text-[#784905]">
                <p className="flex items-center gap-2 font-semibold">
                  <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                  No eligible bill fits within RM{combinedMax}.
                </p>
                <p className="text-xs">
                  The smallest open bill is RM{smallestEligible}. Try raising your gift limit to at least RM{minGiftNeeded}.
                </p>
              </div>
            ) : (
              <div className="space-y-5">
                {/* Plain-language allocation summary */}
                <div className="rounded-2xl border border-[#174C3C]/15 bg-white px-4 py-3.5 text-sm text-[#172E25]">
                  <p className="font-semibold">
                    {activePlan.quote.match > 0
                      ? `Your RM${activePlan.quote.donor} gift can cover ${activePlan.cases.length} ${activePlan.cases.length === 1 ? 'care bill' : 'care bills'} with RM${activePlan.quote.match} in sponsor support.`
                      : `Your RM${activePlan.quote.donor} gift can cover ${activePlan.cases.length} ${activePlan.cases.length === 1 ? 'care bill' : 'care bills'} with no sponsor match used.`}
                  </p>
                  <p className="mt-0.5 text-xs text-[#53635B]">
                    RM{activePlan.quote.total} in total care, with RM{activePlan.quote.unused} of your gift limit remaining.
                  </p>
                </div>

                {/* Primary Financial Summary Grid */}
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                  <div className="rounded-2xl border border-[#E4E8E3] bg-white p-3.5">
                    <p className="text-xs text-[#52635C]">Bills completed</p>
                    <p className="mt-1 text-xl font-bold tabular-nums text-[#192E26]">
                      {activePlan.cases.length}
                    </p>
                  </div>
                  <div className="rounded-2xl border border-[#E4E8E3] bg-white p-3.5">
                    <p className="text-xs text-[#52635C]">Total covered</p>
                    <p className="mt-1 text-xl font-bold tabular-nums text-[#174C3C]">
                      RM{activePlan.quote.total}
                    </p>
                  </div>
                  <div className="rounded-2xl border border-[#E4E8E3] bg-white p-3.5">
                    <p className="text-xs text-[#52635C]">Your gift</p>
                    <p className="mt-1 text-xl font-bold tabular-nums text-[#192E26]">
                      RM{activePlan.quote.donor}
                    </p>
                  </div>
                  <div className="rounded-2xl border border-[#E4E8E3] bg-white p-3.5">
                    <p className="text-xs text-[#52635C]">Sponsor match</p>
                    <p className="mt-1 text-xl font-bold tabular-nums text-[#174C3C]">
                      RM{activePlan.quote.match}
                    </p>
                  </div>
                </div>

                {/* Selected Pets with Avatars */}
                <div className="rounded-2xl border border-[#E4E8E3] bg-white p-4 space-y-3">
                  <div className="flex items-center justify-between text-xs text-[#52635C]">
                    <span className="font-semibold text-[#192E26]">
                      Selected {activePlan.cases.length === 1 ? 'bill' : 'bills'} ({activePlan.label})
                    </span>
                    <span className="tabular-nums">Unused gift limit: RM{activePlan.quote.unused}</span>
                  </div>

                  <ul className="divide-y divide-[#E4E8E3]">
                    {activePlan.cases.map((pet) => {
                      const spritePos = SPRITE_POSITIONS[pet.id]
                      return (
                        <li key={pet.id} className="flex items-center justify-between gap-3 py-2.5 first:pt-0 last:pb-0">
                          <div className="flex items-center gap-3 min-w-0">
                            <div className="h-11 w-11 shrink-0 overflow-hidden rounded-xl border border-[#E4E8E3] bg-[#EFE5D4]">
                              {spritePos ? (
                                <span
                                  aria-hidden="true"
                                  className="pb-portrait-sprite"
                                  style={{ backgroundPosition: spritePos }}
                                />
                              ) : (
                                <AnimalIllustration
                                  caseId={pet.id}
                                  name={pet.name}
                                  species={pet.species}
                                  className="h-full w-full"
                                />
                              )}
                            </div>
                            <div className="min-w-0">
                              <p className="text-sm font-semibold text-[#192E26]">{pet.name}</p>
                              <p className="truncate text-xs text-[#52635C]">
                                {pet.expense} · Due in {pet.daysLeft} {pet.daysLeft === 1 ? 'day' : 'days'}
                              </p>
                            </div>
                          </div>
                          <span className="shrink-0 text-sm font-bold tabular-nums text-[#192E26]">
                            RM{pet.remainingRM}
                          </span>
                        </li>
                      )
                    })}
                  </ul>
                </div>

                {/* Primary CTA */}
                <Button
                  type="button"
                  size="lg"
                  disabled={!inputsValid || activePlan.cases.length === 0}
                  onClick={onReviewGift}
                  className="w-full min-h-[48px] rounded-xl bg-[#174C3C] text-base font-semibold text-white hover:bg-[#10382D]"
                >
                  <span>Review simulated gift</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Button>
              </div>
            )}

            {/* Progressive Disclosure: Compare Plans & Why This Plan */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#CBD4CE]/70 pt-4 text-xs">
              <button
                type="button"
                aria-expanded={compareExpanded}
                onClick={() => setCompareExpanded((v) => !v)}
                className="inline-flex cursor-pointer items-center gap-1.5 font-semibold text-[#174C3C] hover:underline"
              >
                <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{compareExpanded ? 'Hide plan comparison' : 'Compare Plans'}</span>
                <ChevronDown
                  className={cn('h-3.5 w-3.5 transition-transform', compareExpanded && 'rotate-180')}
                  aria-hidden="true"
                />
              </button>

              <button
                type="button"
                aria-expanded={whyOpen}
                onClick={() => setWhyOpen((v) => !v)}
                className="inline-flex cursor-pointer items-center gap-1 font-medium text-[#52635C] hover:text-[#192E26] hover:underline"
              >
                <Info className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Why this plan?</span>
              </button>
            </div>

            {whyOpen && (
              <div className="rounded-2xl border border-[#E4E8E3] bg-white p-4 text-xs leading-relaxed text-[#52635C] space-y-1.5">
                <p>
                  <strong className="text-[#192E26]">Deadline-weighted scoring:</strong> Bills due within 2 days receive 4 points, 3–7 days receive 2 points, and 8+ days receive 1 point. These reflect funding deadlines, not medical severity.
                </p>
                <p>
                  No single strategy wins every metric.{' '}
                  <button
                    type="button"
                    onClick={onOpenMethodology}
                    className="cursor-pointer font-semibold text-[#174C3C] underline"
                  >
                    Read full methodology
                  </button>
                  .
                </p>
              </div>
            )}
          </section>
        </div>
      </div>

      {/* Expanded 3-Plan Comparison + Deferred Chart */}
      {compareExpanded && inputsValid && (
        <PlanComparison
          optimized={optimizedPlan}
          earliest={earliestPlan}
          fair={fairPlan}
          selectedStrategy={selectedStrategy}
          onSelectStrategy={onSelectStrategy}
          eligibleCases={eligibleCases}
          gift={safeGift}
          pool={safePool}
          requiredCaseName={requiredCase?.name ?? null}
        />
      )}

      {inputsValid && eligibleCases.length > 0 && (
        <section className="rounded-2xl border border-[#E3E7E2] bg-white">
          <button
            type="button"
            aria-expanded={chartExpanded}
            onClick={() => setChartExpanded((v) => !v)}
            className="flex w-full cursor-pointer items-center justify-between gap-3 rounded-2xl p-5 text-left hover:bg-[#FAF9F4]"
          >
            <div>
              <h2 className="pb-card-title text-[#172E25]">Compare funding strategies</h2>
              <p className="mt-0.5 text-xs text-[#53635B]">
                Visual chart and table comparing donor share, sponsor match, and unused limit across all three strategies.
              </p>
            </div>
            <ChevronDown
              className={cn('h-5 w-5 shrink-0 text-[#174C3C] transition-transform', chartExpanded && 'rotate-180')}
              aria-hidden="true"
            />
          </button>

          {chartExpanded && (
            <div className="border-t border-[#E3E7E2] p-5">
              <FundingBreakdownChart
                optimized={optimizedPlan}
                earliest={earliestPlan}
                fair={fairPlan}
              />
            </div>
          )}
        </section>
      )}
    </div>
  )
}
