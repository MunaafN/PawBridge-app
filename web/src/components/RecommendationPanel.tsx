import { ChevronDown, ChevronUp, Compass, RotateCcw, Sparkles } from 'lucide-react'
import type { AnimalCase } from '@/data/seedCases'
import type {
  Care14,
  Preference14,
  RecommendedBill,
  Species14,
} from '@/lib/recommendations'
import { AnimalIllustration } from '@/components/AnimalIllustration'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Switch } from '@/components/ui/switch'

interface RecommendationPanelProps {
  isOpen: boolean
  onToggleOpen: () => void
  inputsValid: boolean
  gift: number | null
  pool: number | null
  requiredCaseId: string | null
  onClearRestriction: () => void
  preferences: Preference14
  onChangePreferences: (next: Preference14) => void
  optInHistory: boolean
  onToggleOptInHistory: (next: boolean) => void
  historyCount: number
  onClearPreferencesAndHistory: () => void
  recommendations: RecommendedBill[]
  isDeadlineFallback: boolean
  onReviewBill: (animalCase: AnimalCase) => void
  onOpenUrgentExperiment?: () => void
}

export function RecommendationPanel({
  isOpen,
  onToggleOpen,
  inputsValid,
  gift,
  pool,
  requiredCaseId,
  onClearRestriction,
  preferences,
  onChangePreferences,
  optInHistory,
  onToggleOptInHistory,
  historyCount,
  onClearPreferencesAndHistory,
  recommendations,
  isDeadlineFallback,
  onReviewBill,
  onOpenUrgentExperiment,
}: RecommendationPanelProps) {
  const hasAnyPrefOrHistory =
    Boolean(preferences.species) ||
    Boolean(preferences.category) ||
    optInHistory ||
    historyCount > 0

  return (
    <section
      aria-labelledby="recommendation-panel-heading"
      className="rounded-lg border border-[#E4DDD0] bg-white"
    >
      <button
        type="button"
        aria-expanded={isOpen}
        aria-controls="recommendation-panel-body"
        onClick={onToggleOpen}
        className="flex w-full items-center justify-between gap-3 p-4 text-left transition-colors hover:bg-[#FAF7F2] sm:px-5 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B4332]"
      >
        <div className="flex items-center gap-2.5">
          <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-[#E8F0EB] text-[#1B4332]">
            <Compass className="h-4 w-4" />
          </span>
          <div>
            <h2
              id="recommendation-panel-heading"
              className="font-display text-base font-semibold text-[#1A2420] sm:text-lg"
            >
              Find a bill to support
            </h2>
            <p className="text-xs text-[#4B5952]">
              Optional individual bill discovery using your preferences (separate from bundle optimization).
            </p>
          </div>
        </div>

        <span className="inline-flex items-center gap-1 text-xs font-medium text-[#1B4332]">
          <span>{isOpen ? 'Hide' : 'Explore'}</span>
          {isOpen ? (
            <ChevronUp className="h-4 w-4" />
          ) : (
            <ChevronDown className="h-4 w-4" />
          )}
        </span>
      </button>

      {isOpen && (
        <div
          id="recommendation-panel-body"
          className="border-t border-[#E4DDD0] p-4 space-y-4 sm:p-5"
        >
          {requiredCaseId ? (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-md border border-[#E4DDD0] bg-[#FAF7F2] p-3.5 text-xs text-[#4B5952]">
              <span>
                You are currently restricting the planner to one specific bill. Clear the restriction to browse up to 3 alternative recommendations.
              </span>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={onClearRestriction}
              >
                Clear restriction
              </Button>
            </div>
          ) : (
            <>
              {/* Preference Controls */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <div>
                  <label
                    htmlFor="rec-species-select"
                    className="block text-xs font-medium text-[#1A2420]"
                  >
                    Animal preference
                  </label>
                  <select
                    id="rec-species-select"
                    value={preferences.species ?? ''}
                    onChange={(e) => {
                      const val = e.target.value as Species14 | ''
                      onChangePreferences({
                        ...preferences,
                        species: val === '' ? undefined : val,
                      })
                    }}
                    className="mt-1 flex h-9 w-full rounded-md border border-[#CFC5B4] bg-white px-2.5 text-xs text-[#1A2420] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B4332]"
                  >
                    <option value="">Any species</option>
                    <option value="cat">Cat</option>
                    <option value="dog">Dog</option>
                    <option value="other">Other</option>
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="rec-category-select"
                    className="block text-xs font-medium text-[#1A2420]"
                  >
                    Expense category
                  </label>
                  <select
                    id="rec-category-select"
                    value={preferences.category ?? ''}
                    onChange={(e) => {
                      const val = e.target.value as Care14 | ''
                      onChangePreferences({
                        ...preferences,
                        category: val === '' ? undefined : val,
                      })
                    }}
                    className="mt-1 flex h-9 w-full rounded-md border border-[#CFC5B4] bg-white px-2.5 text-xs text-[#1A2420] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B4332]"
                  >
                    <option value="">Any category</option>
                    <option value="vet">Veterinary Care</option>
                    <option value="preventive">Preventive Care</option>
                    <option value="recovery">Recovery Care</option>
                    <option value="nutrition">Nutrition &amp; Supplies</option>
                    <option value="other">Other</option>
                  </select>
                </div>

                <div className="flex items-end">
                  <label className="flex h-9 w-full cursor-pointer items-center justify-between gap-2 rounded-md border border-[#E4DDD0] bg-[#FAF7F2] px-3 text-xs font-medium text-[#1A2420]">
                    <span>Use recent choices ({historyCount}/5)</span>
                    <Switch
                      checked={optInHistory}
                      onCheckedChange={onToggleOptInHistory}
                      aria-label="Use recent choices"
                    />
                  </label>
                </div>

                <div className="flex items-end">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={!hasAnyPrefOrHistory}
                    onClick={onClearPreferencesAndHistory}
                    className="h-9 w-full text-xs"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    Clear preferences and history
                  </Button>
                </div>
              </div>

              {/* Recommendations List */}
              {!inputsValid || gift === null || pool === null ? (
                <div className="rounded-md border border-[#E4DDD0] bg-[#FAF7F2] p-4 text-xs text-[#4B5952]">
                  Enter a valid whole-RM gift ceiling (RM1–1,000) and demo sponsor balance (RM0–1,000) above to see individual recommendations.
                </div>
              ) : recommendations.length === 0 ? (
                <div className="rounded-md border border-[#E4DDD0] bg-[#FAF7F2] p-4 text-xs text-[#4B5952]">
                  No open bills are individually affordable within RM{gift + Math.min(gift, pool)} (RM{gift} gift + up to RM{Math.min(gift, pool)} match). Increase your gift ceiling or demo sponsor balance to discover individual bills.
                </div>
              ) : (
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <Badge variant={isDeadlineFallback ? 'neutral' : 'default'}>
                        <Sparkles className="h-3 w-3" />
                        {isDeadlineFallback ? 'By deadline' : 'Personalized order'}
                      </Badge>
                      <span className="text-xs text-[#4B5952]">
                        Each option uses the same available match. Choose one to review.
                      </span>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
                    {recommendations.map((rec) => (
                      <article
                        key={rec.animalCase.id}
                        className="flex flex-col justify-between rounded-md border border-[#E4DDD0] bg-[#FAF7F2] p-3.5"
                      >
                        <div>
                          <div className="flex items-start gap-3">
                            <AnimalIllustration
                              caseId={rec.animalCase.id}
                              name={rec.animalCase.name}
                              species={rec.animalCase.species}
                              className="h-12 w-12 shrink-0"
                            />
                            <div className="min-w-0 flex-1">
                              <div className="flex items-center justify-between gap-2">
                                <h3 className="font-display text-base font-semibold text-[#1A2420]">
                                  {rec.animalCase.name}
                                </h3>
                                <span className="font-mono-code tabular-nums text-sm font-semibold text-[#1B4332]">
                                  RM{rec.animalCase.remainingRM}
                                </span>
                              </div>
                              <p className="truncate text-xs text-[#4B5952]">
                                {rec.animalCase.shelter}
                              </p>
                              <p className="text-[11px] text-[#6E7B74]">
                                {rec.animalCase.category} • {rec.animalCase.dueLabel}
                              </p>
                            </div>
                          </div>

                          <div className="mt-2.5 flex flex-wrap gap-1">
                            {rec.reasons.map((reason) => (
                              <span
                                key={reason}
                                className="rounded border border-[#E4DDD0] bg-white px-1.5 py-0.5 text-[10px] font-medium text-[#1B4332]"
                              >
                                {reason}
                              </span>
                            ))}
                          </div>
                        </div>

                        <div className="mt-3 space-y-2 border-t border-[#E4DDD0] pt-2.5">
                          <div className="flex justify-between text-xs text-[#4B5952]">
                            <span>
                              Donor:{' '}
                              <strong className="font-mono-code text-[#1B4332]">
                                RM{rec.donor}
                              </strong>
                            </span>
                            <span>
                              Sponsor:{' '}
                              <strong className="font-mono-code text-[#B45309]">
                                RM{rec.match}
                              </strong>
                            </span>
                          </div>
                          <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            onClick={() => onReviewBill(rec.animalCase)}
                            className="w-full"
                          >
                            Review this bill
                          </Button>
                        </div>
                      </article>
                    ))}
                  </div>
                </div>
              )}

              <p className="text-[11px] text-[#6E7B74]">
                Scores order suggestions only (trained on synthetic data); they are not probabilities. Preference history is opt-in, stored locally without names, medical text, or amounts, and never changes sponsor balances or skip counts while browsing.{' '}
                {onOpenUrgentExperiment && (
                  <button
                    type="button"
                    onClick={onOpenUrgentExperiment}
                    className="font-medium text-[#1B4332] underline hover:text-[#143326] cursor-pointer"
                  >
                    Which bills are easy to miss?
                  </button>
                )}
              </p>
            </>
          )}
        </div>
      )}
    </section>
  )
}
