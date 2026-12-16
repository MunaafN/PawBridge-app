import { useMemo, useState } from 'react'
import { AlertTriangle, RotateCcw, Sparkles } from 'lucide-react'
import { compareUrgent } from '../../../urgent-slot.mjs'
import type { Bill14 } from '@/lib/recommendations'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Switch } from '@/components/ui/switch'

interface ExperimentBill {
  id: string
  name: string
  species: 'dog' | 'cat'
  gapInput: string
  daysInput: string
  status: 'open' | 'pending'
}

const INITIAL_BILLS: ExperimentBill[] = [
  { id: 'exp-pip', name: 'Pip', species: 'dog', gapInput: '20', daysInput: '8', status: 'open' },
  { id: 'exp-coco', name: 'Coco', species: 'dog', gapInput: '25', daysInput: '10', status: 'open' },
  { id: 'exp-ash', name: 'Ash', species: 'dog', gapInput: '30', daysInput: '12', status: 'open' },
  { id: 'exp-fern', name: 'Fern', species: 'cat', gapInput: '40', daysInput: '1', status: 'open' },
]

function parseWholeInt(raw: string, min: number, max: number): number | null {
  const trimmed = raw.trim()
  if (!trimmed || !/^\d+$/.test(trimmed)) return null
  const num = Number(trimmed)
  if (!Number.isSafeInteger(num) || num < min || num > max) return null
  return num
}

export function UrgentSlotExperiment() {
  const [species, setSpecies] = useState<'dog' | 'cat'>('dog')
  const [giftInput, setGiftInput] = useState('25')
  const [poolInput, setPoolInput] = useState('25')
  const [bills, setBills] = useState<ExperimentBill[]>(() =>
    INITIAL_BILLS.map((b) => ({ ...b })),
  )

  const giftVal = parseWholeInt(giftInput, 1, 1000)
  const poolVal = parseWholeInt(poolInput, 0, 1000)

  const parsedBills = useMemo(
    () =>
      bills.map((b) => ({
        bill: b,
        gap: parseWholeInt(b.gapInput, 1, 100000),
        days: parseWholeInt(b.daysInput, 1, 365),
      })),
    [bills],
  )

  const hasInvalidInput =
    giftVal === null ||
    poolVal === null ||
    parsedBills.some((item) => item.gap === null || item.days === null)

  const comparison = useMemo(() => {
    if (hasInvalidInput || giftVal === null || poolVal === null) return null
    const rows: Bill14[] = parsedBills.map(({ bill, gap, days }) => ({
      id: bill.id,
      status: bill.status,
      species: bill.species,
      category: 'vet',
      gap: gap as number,
      days: days as number,
      skips: 0,
      views: 0,
    }))
    const res = compareUrgent(rows, giftVal, poolVal, species)
    const billById = new Map(
      parsedBills.map(({ bill, gap, days }) => [
        bill.id,
        { ...bill, gap: gap as number, days: days as number },
      ]),
    )
    const countPreferred = (items: typeof res.ranked) =>
      items.filter((item) => billById.get(item.id)?.species === species).length
    const hasUrgent = (items: typeof res.ranked) =>
      items.some((item) => (billById.get(item.id)?.days ?? 999) <= 2)
    const changed =
      res.ranked.length !== res.adjusted.length ||
      res.ranked.some((item, idx) => item.id !== res.adjusted[idx]?.id)

    return {
      ranked: res.ranked,
      adjusted: res.adjusted,
      billById,
      rankedPreferred: countPreferred(res.ranked),
      adjustedPreferred: countPreferred(res.adjusted),
      rankedHasUrgent: hasUrgent(res.ranked),
      adjustedHasUrgent: hasUrgent(res.adjusted),
      changed,
    }
  }, [hasInvalidInput, giftVal, poolVal, parsedBills, species])

  const handleReset = () => {
    setSpecies('dog')
    setGiftInput('25')
    setPoolInput('25')
    setBills(INITIAL_BILLS.map((b) => ({ ...b })))
  }

  return (
    <div className="rounded-lg border border-[#E4DDD0] bg-white p-5 space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <Badge variant="amber" className="mb-1.5">
            Isolated Experiment • Simulated Cases Only • No Allocations or Receipts
          </Badge>
          <h3 className="font-display text-lg font-semibold text-[#1A2420]">
            Which bills are easy to miss?
          </h3>
          <p className="mt-1 text-xs leading-relaxed text-[#4B5952]">
            Compare the production ranker against an optional urgent-slot rule (using species preference only, no history). Each suggestion is an independent alternative; never sum their costs or imply joint affordability.
          </p>
        </div>

        <Button type="button" variant="outline" size="sm" onClick={handleReset}>
          <RotateCcw className="h-3.5 w-3.5" />
          Reset example
        </Button>
      </div>

      {/* Controls */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div>
          <label htmlFor="exp-species" className="block text-xs font-medium text-[#1A2420]">
            Preferred animal species
          </label>
          <select
            id="exp-species"
            value={species}
            onChange={(e) => setSpecies(e.target.value as 'dog' | 'cat')}
            className="mt-1 flex h-9 w-full rounded-md border border-[#CFC5B4] bg-white px-2.5 text-xs text-[#1A2420] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B4332]"
          >
            <option value="dog">Dog</option>
            <option value="cat">Cat</option>
          </select>
        </div>

        <div>
          <label htmlFor="exp-gift" className="block text-xs font-medium text-[#1A2420]">
            Donation budget (RM1–1,000)
          </label>
          <Input
            id="exp-gift"
            type="number"
            min={1}
            max={1000}
            step={1}
            value={giftInput}
            aria-invalid={giftVal === null}
            onChange={(e) => setGiftInput(e.target.value)}
            className="mt-1 h-9 font-mono-code tabular-nums text-xs"
          />
        </div>

        <div>
          <label htmlFor="exp-pool" className="block text-xs font-medium text-[#1A2420]">
            Sponsor availability (RM0–1,000)
          </label>
          <Input
            id="exp-pool"
            type="number"
            min={0}
            max={1000}
            step={1}
            value={poolInput}
            aria-invalid={poolVal === null}
            onChange={(e) => setPoolInput(e.target.value)}
            className="mt-1 h-9 font-mono-code tabular-nums text-xs"
          />
        </div>
      </div>

      {/* Editable Fictional Cases */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {parsedBills.map(({ bill, gap, days }) => (
          <div
            key={bill.id}
            className="rounded-md border border-[#E4DDD0] bg-[#FAF7F2] p-3 space-y-2 text-xs"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="font-display text-sm font-semibold text-[#1A2420]">
                {bill.name} ({bill.species})
              </span>
              <label className="flex cursor-pointer items-center gap-1.5 text-[11px] font-medium text-[#4B5952]">
                <span>{bill.status === 'open' ? 'Open' : 'Pending'}</span>
                <Switch
                  checked={bill.status === 'open'}
                  onCheckedChange={(checked) =>
                    setBills((prev) =>
                      prev.map((item) =>
                        item.id === bill.id
                          ? { ...item, status: checked ? 'open' : 'pending' }
                          : item,
                      ),
                    )
                  }
                  aria-label={`Toggle ${bill.name} open status`}
                />
              </label>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label htmlFor={`${bill.id}-gap`} className="block text-[11px] text-[#4B5952]">
                  Expense (RM)
                </label>
                <Input
                  id={`${bill.id}-gap`}
                  type="number"
                  min={1}
                  max={100000}
                  step={1}
                  value={bill.gapInput}
                  aria-invalid={gap === null}
                  onChange={(e) =>
                    setBills((prev) =>
                      prev.map((item) =>
                        item.id === bill.id ? { ...item, gapInput: e.target.value } : item,
                      ),
                    )
                  }
                  className="mt-0.5 h-8 bg-white font-mono-code tabular-nums text-xs"
                />
              </div>

              <div>
                <label htmlFor={`${bill.id}-days`} className="block text-[11px] text-[#4B5952]">
                  Days due
                </label>
                <Input
                  id={`${bill.id}-days`}
                  type="number"
                  min={1}
                  max={365}
                  step={1}
                  value={bill.daysInput}
                  aria-invalid={days === null}
                  onChange={(e) =>
                    setBills((prev) =>
                      prev.map((item) =>
                        item.id === bill.id ? { ...item, daysInput: e.target.value } : item,
                      ),
                    )
                  }
                  className="mt-0.5 h-8 bg-white font-mono-code tabular-nums text-xs"
                />
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Validation Error or Comparison Output */}
      {hasInvalidInput ? (
        <div
          role="alert"
          className="flex items-center gap-2 rounded-md border border-[#991B1B]/30 bg-[#FEF2F2] p-3 text-xs font-medium text-[#991B1B]"
        >
          <AlertTriangle className="h-4 w-4 shrink-0" />
          <span>
            Enter whole integers for budget (RM1–1,000), sponsor (RM0–1,000), expense (RM1–100,000), and days (1–365).
          </span>
        </div>
      ) : comparison ? (
        <div className="space-y-4" aria-live="polite">
          <div className="rounded-md border border-[#E4DDD0] bg-[#FAF7F2] p-3 text-xs text-[#4B5952]">
            {comparison.ranked.length === 0 ? (
              <span>
                No open simulated bills fit within RM{(giftVal as number) + Math.min(giftVal as number, poolVal as number)}.
              </span>
            ) : comparison.changed ? (
              <span className="text-[#1A2420]">
                <strong className="text-[#1B4332]">Urgent bill surfaced:</strong>{' '}
                The original ranker had no due-within-2-days bill in its top 3, so the optional urgent-slot rule replaced one suggestion with an urgent bill while keeping {comparison.adjustedPreferred} preferred {species} {comparison.adjustedPreferred === 1 ? 'option' : 'options'} (down from {comparison.rankedPreferred}).
              </span>
            ) : (
              <span>
                Both lists match: {comparison.rankedPreferred} preferred {species}{' '}
                {comparison.rankedPreferred === 1 ? 'option' : 'options'} retained
                {comparison.rankedHasUrgent
                  ? ' and an urgent bill (≤ 2 days) is already visible.'
                  : ' (no eligible urgent replacement needed or fewer than 3 bills fit).'}
              </span>
            )}
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {[
              {
                title: 'Original Ranker (Top 3)',
                items: comparison.ranked,
                preferredCount: comparison.rankedPreferred,
              },
              {
                title: 'Optional Urgent-Slot (Top 3)',
                items: comparison.adjusted,
                preferredCount: comparison.adjustedPreferred,
              },
            ].map((col) => (
              <div
                key={col.title}
                className="rounded-md border border-[#E4DDD0] bg-[#FAF7F2] p-4 space-y-2.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <h4 className="font-display text-sm font-semibold text-[#1A2420]">
                    {col.title}
                  </h4>
                  <Badge variant="outline">
                    {col.preferredCount} {species} retained
                  </Badge>
                </div>

                {col.items.length === 0 ? (
                  <p className="text-xs text-[#6E7B74]">No affordable open bills.</p>
                ) : (
                  <ul className="space-y-2">
                    {col.items.map((item) => {
                      const b = comparison.billById.get(item.id)
                      if (!b) return null
                      const isUrgent = b.days <= 2
                      return (
                        <li
                          key={item.id}
                          className="rounded border border-[#E4DDD0] bg-white p-2.5 text-xs"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-semibold text-[#1A2420]">
                              {b.name} ({b.species}) • {b.days} {b.days === 1 ? 'day' : 'days'}
                            </span>
                            <span className="font-mono-code tabular-nums font-semibold text-[#1B4332]">
                              RM{b.gap} (Donor RM{item.donor})
                            </span>
                          </div>
                          <div className="mt-1 flex flex-wrap gap-1">
                            {isUrgent && (
                              <Badge variant="amber">
                                <Sparkles className="h-2.5 w-2.5" />
                                Urgent ≤ 2d
                              </Badge>
                            )}
                            {item.reasons.map((r) => (
                              <span
                                key={r}
                                className="rounded bg-[#F3EDE2] px-1.5 py-0.5 text-[10px] text-[#4B5952]"
                              >
                                {r}
                              </span>
                            ))}
                          </div>
                        </li>
                      )
                    })}
                  </ul>
                )}
              </div>
            ))}
          </div>
        </div>
      ) : null}
    </div>
  )
}
