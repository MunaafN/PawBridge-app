import { CalendarClock, CheckCircle2, FileText, Pin } from 'lucide-react'
import type { AnimalCase } from '@/data/seedCases'
import { getDeadlineWeight } from '@/lib/planner'
import { AnimalIllustration } from '@/components/AnimalIllustration'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Switch } from '@/components/ui/switch'
import { cn } from '@/lib/utils'

interface CaseCardProps {
  animalCase: AnimalCase
  isSelectedInPlan: boolean
  isRequired: boolean
  disableRequireToggle: boolean
  onToggleRequire: (caseId: string) => void
  onOpenInvoice: (animalCase: AnimalCase) => void
}

export function CaseCard({
  animalCase,
  isSelectedInPlan,
  isRequired,
  disableRequireToggle,
  onToggleRequire,
  onOpenInvoice,
}: CaseCardProps) {
  const weight = getDeadlineWeight(animalCase.daysLeft)
  const isFunded = animalCase.status === 'funded'

  return (
    <article
      className={cn(
        'flex flex-col justify-between rounded-lg border bg-white p-4 transition-colors sm:p-5',
        isFunded
          ? 'border-[#E4DDD0] bg-[#F8F5EE] opacity-75'
          : isSelectedInPlan
            ? 'border-[#1B4332] ring-1 ring-[#1B4332]/20'
            : 'border-[#E4DDD0]',
      )}
    >
      <div>
        <div className="flex items-start gap-3.5">
          <AnimalIllustration
            caseId={animalCase.id}
            name={animalCase.name}
            species={animalCase.species}
            className="h-18 w-18 shrink-0 sm:h-20 sm:w-20"
          />

          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <h3 className="font-display text-lg font-semibold text-[#1A2420]">
                  {animalCase.name}
                </h3>
                {isFunded ? (
                  <Badge variant="default">
                    <CheckCircle2 className="h-3 w-3" />
                    Simulated Funded
                  </Badge>
                ) : isSelectedInPlan ? (
                  <Badge variant="default">In selected plan</Badge>
                ) : null}
              </div>

              <span className="font-mono-code tabular-nums text-lg font-semibold text-[#1B4332]">
                RM{animalCase.remainingRM}
              </span>
            </div>

            <p className="mt-0.5 text-xs text-[#4B5952]">{animalCase.ageLabel}</p>
            <p className="mt-1 text-xs font-medium text-[#1A2420]">{animalCase.shelter}</p>
          </div>
        </div>

        <div className="mt-3.5 border-t border-[#E4DDD0] pt-3">
          <p className="text-sm font-medium text-[#1A2420]">{animalCase.expense}</p>

          <div className="mt-2.5 flex flex-wrap items-center gap-2">
            <Badge variant={animalCase.daysLeft <= 2 ? 'amber' : 'neutral'}>
              <CalendarClock className="h-3 w-3" />
              {animalCase.dueLabel}
            </Badge>
            <Badge variant="outline" title="Deadline-only weight (not medical priority)">
              {weight} {weight === 1 ? 'pt' : 'pts'} (deadline weight)
            </Badge>
            {!isFunded && (animalCase.eligibleSkips ?? 0) > 0 && (
              <Badge
                variant="amber"
                title="Individually affordable on earlier confirmed unrestricted gifts in this browser, but left unfunded"
              >
                {animalCase.eligibleSkips}{' '}
                {animalCase.eligibleSkips === 1 ? 'eligible skip' : 'eligible skips'} (+
                {Math.min(3, animalCase.eligibleSkips ?? 0)} Fair pt
                {Math.min(3, animalCase.eligibleSkips ?? 0) === 1 ? '' : 's'})
              </Badge>
            )}
          </div>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[#E4DDD0] pt-3">
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={() => onOpenInvoice(animalCase)}
          className="h-8 px-2.5 text-xs text-[#1B4332]"
        >
          <FileText className="h-3.5 w-3.5" />
          Mock invoice ({animalCase.invoiceId})
        </Button>

        {!isFunded && (
          <label className="flex cursor-pointer items-center gap-2 text-xs font-medium text-[#1A2420]">
            <Pin className="h-3.5 w-3.5 text-[#4B5952]" />
            <span>Require this bill</span>
            <Switch
              checked={isRequired}
              disabled={disableRequireToggle}
              onCheckedChange={() => onToggleRequire(animalCase.id)}
              aria-label={`Require ${animalCase.name}'s bill only`}
            />
          </label>
        )}
      </div>
    </article>
  )
}
