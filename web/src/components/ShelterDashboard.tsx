import { useMemo, useState } from 'react'
import {
  AlertTriangle,
  Building2,
  CheckCircle2,
  Clock,
  FileSearch,
  Flag,
  PlusCircle,
  RotateCcw,
  ShieldCheck,
} from 'lucide-react'
import type { AnimalCase, AnimalSpecies, CaseStatus } from '@/data/seedCases'
import {
  buildLocalInvoiceHistory,
  normalizeInvoiceKey,
  toReviewRow,
} from '@/lib/invoiceReviewHelpers'
import { MAX_CASES } from '@/lib/storage'
import type { SimulationReceipt } from '@/components/ReceiptView'
import InvoiceReview from '@/review/InvoiceReview'
import { screenInvoice } from '@/review/screen.mjs'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { cn } from '@/lib/utils'

interface ShelterDashboardProps {
  cases: AnimalCase[]
  receipts: SimulationReceipt[]
  revision: number
  onAddCase: (newCase: AnimalCase) => void
  onUpdateStatus: (
    caseId: string,
    nextStatus: CaseStatus,
    expectedMatchSignature?: string | null,
  ) => void
}

const EXPENSE_CATEGORIES = [
  'Veterinary Care',
  'Preventive Care',
  'Recovery Care',
  'Nutrition & Supplies',
  'Other',
] as const

const STATUS_BADGE_MAP: Record<
  CaseStatus,
  { label: string; variant: 'default' | 'amber' | 'neutral' | 'danger' }
> = {
  open: { label: 'Approved • Open', variant: 'default' },
  pending: { label: 'Pending Review', variant: 'amber' },
  overdue: { label: 'Overdue (Excluded)', variant: 'danger' },
  flagged: { label: 'Flagged (Excluded)', variant: 'danger' },
  funded: { label: 'Simulated Funded', variant: 'neutral' },
}

export function ShelterDashboard({
  cases,
  receipts,
  revision,
  onAddCase,
  onUpdateStatus,
}: ShelterDashboardProps) {
  const [name, setName] = useState('')
  const [shelter, setShelter] = useState('')
  const [invoiceId, setInvoiceId] = useState('')
  const [category, setCategory] = useState<string>(EXPENSE_CATEGORIES[0])
  const [expense, setExpense] = useState('')
  const [species, setSpecies] = useState<AnimalSpecies>('dog')
  const [remainingInput, setRemainingInput] = useState('')
  const [daysInput, setDaysInput] = useState('')
  const [formError, setFormError] = useState<string | null>(null)
  const [formSuccess, setFormSuccess] = useState<string | null>(null)
  const [filter, setFilter] = useState<'all' | CaseStatus>('all')

  // Human review state for pending case similarity alerts
  const [reviewingCaseId, setReviewingCaseId] = useState<string | null>(null)
  const [ackContext, setAckContext] = useState<{
    caseId: string
    signature: string
    revision: number
  } | null>(null)

  // Independent "Try invoice comparison" sandbox state (never writes to storage or ledger)
  const [tryRefA, setTryRefA] = useState('CARE-70519')
  const [tryRefB, setTryRefB] = useState('CARE-70518')
  const [tryPet, setTryPet] = useState('Luna')
  const [tryShelterA, setTryShelterA] = useState('North')
  const [tryShelterB, setTryShelterB] = useState('North')
  const [tryCategory, setTryCategory] = useState('Care')

  const atLimit = cases.length >= MAX_CASES

  const reviewingCase = useMemo(
    () =>
      reviewingCaseId
        ? cases.find((c) => c.id === reviewingCaseId && c.status === 'pending') ?? null
        : null,
    [cases, reviewingCaseId],
  )

  const reviewingScreening = useMemo(() => {
    if (!reviewingCase) return null
    const historyEntries = buildLocalInvoiceHistory(
      cases,
      receipts,
      reviewingCase.id,
    )
    const historyRows = historyEntries.map((e) => e.row)
    const candidate = toReviewRow(reviewingCase)
    const matches = screenInvoice(candidate, historyRows)
    const signature = matches.map((m) => `${m.index}:${m.reason}`).join('|')
    return { candidate, historyEntries, historyRows, matches, signature }
  }, [reviewingCase, cases, receipts])

  const isAcknowledged = Boolean(
    reviewingCase &&
      reviewingScreening &&
      ackContext &&
      ackContext.caseId === reviewingCase.id &&
      ackContext.signature === reviewingScreening.signature &&
      ackContext.revision === revision,
  )

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setFormError(null)
    setFormSuccess(null)

    if (atLimit) {
      setFormError(`Maximum of ${MAX_CASES} cases reached in this sandbox.`)
      return
    }

    const cleanName = name.trim()
    const cleanShelter = shelter.trim()
    const cleanInvoice = invoiceId.trim()
    const cleanExpense = expense.trim() || `${category} (fictional bill)`

    if (!cleanName || !cleanShelter || !cleanInvoice) {
      setFormError(
        'Case name, fictional shelter, and unique invoice ID are all required and cannot be blank.',
      )
      return
    }

    if (!normalizeInvoiceKey(cleanInvoice)) {
      setFormError(
        'Invoice ID must include at least one letter or digit (references that normalize to empty are rejected).',
      )
      return
    }

    const duplicateInvoice = cases.some(
      (c) => c.invoiceId.trim().toLowerCase() === cleanInvoice.toLowerCase(),
    )
    if (duplicateInvoice) {
      setFormError(`Invoice ID "${cleanInvoice}" already exists. Enter a unique invoice ID.`)
      return
    }

    if (!/^\d+$/.test(remainingInput.trim())) {
      setFormError('Remaining amount must be a whole RM integer between 1 and 100,000.')
      return
    }
    const remainingRM = Number(remainingInput.trim())
    if (!Number.isSafeInteger(remainingRM) || remainingRM < 1 || remainingRM > 100000) {
      setFormError('Remaining amount must be between RM1 and RM100,000.')
      return
    }

    if (!/^\d+$/.test(daysInput.trim())) {
      setFormError('Days remaining must be a whole integer between 1 and 365.')
      return
    }
    const daysLeft = Number(daysInput.trim())
    if (!Number.isSafeInteger(daysLeft) || daysLeft < 1 || daysLeft > 365) {
      setFormError('Days remaining must be between 1 and 365.')
      return
    }

    const created: AnimalCase = {
      id: `case-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      name: cleanName,
      species,
      ageLabel:
        species === 'cat'
          ? 'Fictional Cat Case'
          : species === 'dog'
            ? 'Fictional Dog Case'
            : species === 'other'
              ? 'Fictional Animal Case (Other)'
              : 'Fictional Animal Case (Unknown species)',
      shelter: cleanShelter,
      location: 'Malaysia (Demo)',
      expense: cleanExpense,
      category,
      remainingRM,
      daysLeft,
      dueLabel: `Due in ${daysLeft} ${daysLeft === 1 ? 'day' : 'days'} (Demo Day +${daysLeft})`,
      invoiceId: cleanInvoice,
      invoiceDateLabel: 'Submitted in Sandbox',
      invoiceLines: [{ description: `${cleanExpense} (mock)`, amountRM: remainingRM }],
      status: 'pending',
      eligibleSkips: 0,
    }

    onAddCase(created)
    setName('')
    setShelter('')
    setInvoiceId('')
    setExpense('')
    setRemainingInput('')
    setDaysInput('')
    setFormSuccess(
      `Added "${created.name}" (${created.invoiceId}) as Pending Demo Review. Screen and approve it below before it enters donor matching.`,
    )
  }

  const handleRequestApprove = (pendingCase: AnimalCase) => {
    const historyEntries = buildLocalInvoiceHistory(cases, receipts, pendingCase.id)
    const historyRows = historyEntries.map((e) => e.row)
    const candidate = toReviewRow(pendingCase)
    let matches: ReturnType<typeof screenInvoice> = []
    try {
      matches = screenInvoice(candidate, historyRows)
    } catch {
      // Invalid candidate reference cannot be approved
      return
    }

    if (matches.length === 0) {
      setReviewingCaseId(null)
      setAckContext(null)
      onUpdateStatus(pendingCase.id, 'open', '')
      return
    }

    setReviewingCaseId(pendingCase.id)
    setAckContext(null)
  }

  const pendingCount = cases.filter((c) => c.status === 'pending').length
  const openCount = cases.filter((c) => c.status === 'open').length
  const excludedCount = cases.filter(
    (c) => c.status === 'overdue' || c.status === 'flagged',
  ).length

  const visibleCases =
    filter === 'all' ? cases : cases.filter((c) => c.status === filter)

  return (
    <section aria-labelledby="shelter-heading" className="space-y-8">
      <div className="border-b border-[#E4DDD0] pb-5">
        <Badge variant="amber" className="mb-2">
          Simulation • Local Shelter Sandbox
        </Badge>
        <h2
          id="shelter-heading"
          className="font-display text-2xl font-semibold text-[#1A2420] sm:text-3xl"
        >
          Shelter sandbox &amp; demo approval workflow
        </h2>
        <p className="mt-1.5 max-w-2xl text-sm text-[#4B5952]">
          Submit fictional animal expenses and test the demo reviewer workflow. New cases start <strong>pending</strong> and are screened locally against this browser’s records before approval. All data is local to your browser; no genuine verification or shared shelter state exists.
        </p>
      </div>

      {/* Add Fictional Case Form */}
      <form
        onSubmit={handleSubmit}
        noValidate
        className="rounded-lg border border-[#E4DDD0] bg-white p-5 space-y-4"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Building2 className="h-5 w-5 text-[#1B4332]" />
            <h3 className="font-display text-lg font-semibold text-[#1A2420]">
              Submit fictional expense case
            </h3>
          </div>
          <span className="font-mono-code text-xs text-[#4B5952]">
            {cases.length} / {MAX_CASES} {cases.length === 1 ? 'case' : 'cases'}
          </span>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <div>
            <label htmlFor="sb-name" className="block text-xs font-medium text-[#1A2420]">
              Fictional animal name *
            </label>
            <Input
              id="sb-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g., Kopi"
              className="mt-1"
              disabled={atLimit}
            />
          </div>

          <div>
            <label htmlFor="sb-shelter" className="block text-xs font-medium text-[#1A2420]">
              Fictional shelter name *
            </label>
            <Input
              id="sb-shelter"
              value={shelter}
              onChange={(e) => setShelter(e.target.value)}
              placeholder="e.g., Melaka Paws Home (Fictional)"
              className="mt-1"
              disabled={atLimit}
            />
          </div>

          <div>
            <label htmlFor="sb-invoice" className="block text-xs font-medium text-[#1A2420]">
              Unique mock invoice ID *
            </label>
            <Input
              id="sb-invoice"
              value={invoiceId}
              onChange={(e) => setInvoiceId(e.target.value)}
              placeholder="e.g., SIM-INV-2026-0104"
              className="mt-1 font-mono-code"
              disabled={atLimit}
            />
          </div>

          <div>
            <label htmlFor="sb-category" className="block text-xs font-medium text-[#1A2420]">
              Expense type
            </label>
            <select
              id="sb-category"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              disabled={atLimit}
              className="mt-1 flex h-10 w-full rounded-md border border-[#CFC5B4] bg-white px-3 py-2 text-sm text-[#1A2420] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B4332]"
            >
              {EXPENSE_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="sb-species" className="block text-xs font-medium text-[#1A2420]">
              Species (for illustration)
            </label>
            <select
              id="sb-species"
              value={species}
              onChange={(e) => setSpecies(e.target.value as AnimalSpecies)}
              disabled={atLimit}
              className="mt-1 flex h-10 w-full rounded-md border border-[#CFC5B4] bg-white px-3 py-2 text-sm text-[#1A2420] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B4332]"
            >
              <option value="dog">Dog</option>
              <option value="cat">Cat</option>
              <option value="other">Other</option>
              <option value="unknown">Unknown</option>
            </select>
          </div>

          <div>
            <label htmlFor="sb-expense" className="block text-xs font-medium text-[#1A2420]">
              Expense description
            </label>
            <Input
              id="sb-expense"
              value={expense}
              onChange={(e) => setExpense(e.target.value)}
              placeholder="e.g., Wound dressing & checkup"
              className="mt-1"
              disabled={atLimit}
            />
          </div>

          <div>
            <label htmlFor="sb-rm" className="block text-xs font-medium text-[#1A2420]">
              Remaining RM (1–100,000) *
            </label>
            <Input
              id="sb-rm"
              type="number"
              inputMode="numeric"
              min={1}
              max={100000}
              step={1}
              value={remainingInput}
              onChange={(e) => setRemainingInput(e.target.value)}
              placeholder="e.g., 25"
              className="mt-1 font-mono-code tabular-nums"
              disabled={atLimit}
            />
          </div>

          <div>
            <label htmlFor="sb-days" className="block text-xs font-medium text-[#1A2420]">
              Days until due (1–365) *
            </label>
            <Input
              id="sb-days"
              type="number"
              inputMode="numeric"
              min={1}
              max={365}
              step={1}
              value={daysInput}
              onChange={(e) => setDaysInput(e.target.value)}
              placeholder="e.g., 2"
              className="mt-1 font-mono-code tabular-nums"
              disabled={atLimit}
            />
          </div>

          <div className="flex items-end">
            <Button type="submit" disabled={atLimit} className="w-full">
              <PlusCircle className="h-4 w-4" />
              Add pending case
            </Button>
          </div>
        </div>

        {formError && (
          <div
            role="alert"
            className="flex items-start gap-2 rounded-md border border-[#991B1B]/30 bg-[#FEF2F2] p-3 text-xs font-medium text-[#991B1B]"
          >
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{formError}</span>
          </div>
        )}

        {formSuccess && (
          <div
            role="status"
            className="flex items-start gap-2 rounded-md border border-[#1B4332]/25 bg-[#E8F0EB] p-3 text-xs font-medium text-[#1B4332]"
          >
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{formSuccess}</span>
          </div>
        )}
      </form>

      {/* Human Review Panel when a pending case has invoice similarity matches */}
      {reviewingCase && reviewingScreening && (
        <section
          aria-label="Human invoice similarity review"
          className="rounded-lg border border-[#F59E0B]/60 bg-[#FEF3C7]/45 p-5 space-y-4"
        >
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div>
              <Badge variant="amber">Human Review Required • Simulation Only</Badge>
              <h3 className="font-display mt-1.5 text-lg font-semibold text-[#1A2420]">
                Compare similar local invoice reference before approving {reviewingCase.name}
              </h3>
              <p className="text-xs text-[#4B5952]">
                Similarity screening never proves fraud or intent. Compare issuer, reference, pet, shelter, and expense category before deciding.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div className="rounded-md border border-[#CFC5B4] bg-white p-4 text-xs space-y-1">
              <p className="font-semibold uppercase tracking-wide text-[#1B4332]">
                Incoming Pending Record
              </p>
              <p className="font-mono-code text-sm font-semibold text-[#1A2420]">
                {reviewingCase.invoiceId}
              </p>
              <p>
                <strong>Pet:</strong> {reviewingCase.name}
              </p>
              <p>
                <strong>Shelter:</strong> {reviewingCase.shelter}
              </p>
              <p>
                <strong>Category:</strong> {reviewingCase.category}
              </p>
              <p>
                <strong>Amount:</strong> RM{reviewingCase.remainingRM} ({reviewingCase.daysLeft}d)
              </p>
            </div>

            <div className="rounded-md border border-[#CFC5B4] bg-white p-4 text-xs space-y-2">
              <p className="font-semibold uppercase tracking-wide text-[#92400E]">
                Matched Local Record(s)
              </p>
              {reviewingScreening.matches.map(({ index, reason }) => {
                const entry = reviewingScreening.historyEntries[index]
                return (
                  <div key={`${entry.id}-${reason}`} className="border-t border-[#E4DDD0] pt-2 first:border-t-0 first:pt-0">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono-code text-sm font-semibold text-[#1A2420]">
                        {entry.row.invoice}
                      </span>
                      <Badge variant="outline">
                        {entry.source === 'archived-receipt' ? 'Archived receipt' : 'Active/Queue'}
                      </Badge>
                    </div>
                    <p>
                      <strong>Pet:</strong> {entry.row.pet} • <strong>Shelter:</strong> {entry.row.shelter}
                    </p>
                    <p>
                      <strong>Category:</strong> {entry.row.category} • <strong>Rule:</strong> {reason}
                    </p>
                  </div>
                )
              })}
            </div>
          </div>

          <div className="rounded-md border border-[#E4DDD0] bg-white p-4 text-xs text-[#1A2420]">
            <InvoiceReview
              candidate={reviewingScreening.candidate}
              history={reviewingScreening.historyRows}
            />
          </div>

          <label className="flex cursor-pointer items-start gap-2.5 text-xs font-medium text-[#1A2420]">
            <input
              type="checkbox"
              checked={isAcknowledged}
              onChange={(e) => {
                if (e.target.checked) {
                  setAckContext({
                    caseId: reviewingCase.id,
                    signature: reviewingScreening.signature,
                    revision,
                  })
                } else {
                  setAckContext(null)
                }
              }}
              className="mt-0.5 h-4 w-4 rounded border-[#CFC5B4] accent-[#1B4332]"
            />
            <span>
              I have compared the incoming case and matched local record(s) and confirm this simulated case should proceed to approval.
            </span>
          </label>

          <div className="flex flex-wrap gap-2">
            <Button
              type="button"
              size="sm"
              disabled={!isAcknowledged}
              onClick={() => {
                onUpdateStatus(
                  reviewingCase.id,
                  'open',
                  reviewingScreening.signature,
                )
                setReviewingCaseId(null)
                setAckContext(null)
              }}
            >
              <ShieldCheck className="h-3.5 w-3.5" />
              Confirm approval
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => {
                setReviewingCaseId(null)
                setAckContext(null)
              }}
            >
              Leave pending
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => {
                onUpdateStatus(reviewingCase.id, 'flagged')
                setReviewingCaseId(null)
                setAckContext(null)
              }}
            >
              <Flag className="h-3.5 w-3.5" />
              Flag &amp; exclude
            </Button>
          </div>
        </section>
      )}

      {/* Demo Reviewer Queue */}
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="font-display text-xl font-semibold text-[#1A2420]">
              Demo reviewer queue
            </h3>
            <p className="text-xs text-[#4B5952]">
              {openCount} approved &amp; open • {pendingCount} pending review • {excludedCount} overdue/flagged
            </p>
          </div>

          <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filter cases by status">
            {(['all', 'pending', 'open', 'overdue', 'flagged', 'funded'] as const).map(
              (statusKey) => (
                <button
                  key={statusKey}
                  type="button"
                  onClick={() => setFilter(statusKey)}
                  className={cn(
                    'rounded-md border px-2.5 py-1 text-xs font-medium capitalize transition-colors cursor-pointer',
                    filter === statusKey
                      ? 'border-[#1B4332] bg-[#1B4332] text-white'
                      : 'border-[#E4DDD0] bg-white text-[#4B5952] hover:bg-[#F3EDE2]',
                  )}
                >
                  {statusKey}
                </button>
              ),
            )}
          </div>
        </div>

        <div className="divide-y divide-[#E4DDD0] rounded-lg border border-[#E4DDD0] bg-white">
          {visibleCases.length === 0 ? (
            <p className="p-6 text-center text-sm text-[#6E7B74]">
              No cases match the selected status filter.
            </p>
          ) : (
            visibleCases.map((c) => {
              const badgeInfo = STATUS_BADGE_MAP[c.status]
              return (
                <div
                  key={c.id}
                  className="flex flex-col justify-between gap-3 p-4 sm:flex-row sm:items-center"
                >
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-display text-base font-semibold text-[#1A2420]">
                        {c.name}
                      </span>
                      <Badge variant={badgeInfo.variant}>{badgeInfo.label}</Badge>
                      <span className="font-mono-code text-xs text-[#4B5952]">
                        {c.invoiceId}
                      </span>
                    </div>
                    <p className="text-xs text-[#4B5952]">
                      {c.shelter} • {c.category} • {c.expense}
                    </p>
                    <p className="font-mono-code text-xs font-medium text-[#1A2420]">
                      RM{c.remainingRM} • {c.daysLeft}d remaining
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    {c.status === 'pending' && (
                      <Button
                        type="button"
                        size="sm"
                        onClick={() => handleRequestApprove(c)}
                      >
                        <ShieldCheck className="h-3.5 w-3.5" />
                        Approve for matching
                      </Button>
                    )}

                    {(c.status === 'open' || c.status === 'pending') && (
                      <>
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => onUpdateStatus(c.id, 'overdue')}
                        >
                          <Clock className="h-3.5 w-3.5" />
                          Mark overdue
                        </Button>
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => onUpdateStatus(c.id, 'flagged')}
                        >
                          <Flag className="h-3.5 w-3.5" />
                          Flag
                        </Button>
                      </>
                    )}

                    {(c.status === 'overdue' || c.status === 'flagged') && (
                      <Button
                        type="button"
                        variant="secondary"
                        size="sm"
                        onClick={() => onUpdateStatus(c.id, 'open')}
                      >
                        <RotateCcw className="h-3.5 w-3.5" />
                        Restore to open
                      </Button>
                    )}
                  </div>
                </div>
              )
            })
          )}
        </div>
      </div>

      {/* Independent Interactive Invoice Comparison Sandbox */}
      <section
        aria-labelledby="try-invoice-heading"
        className="rounded-lg border border-[#E4DDD0] bg-white p-5 space-y-4"
      >
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex items-start gap-2.5">
            <FileSearch className="mt-0.5 h-5 w-5 shrink-0 text-[#1B4332]" />
            <div>
              <h3
                id="try-invoice-heading"
                className="font-display text-lg font-semibold text-[#1A2420]"
              >
                Try invoice comparison
              </h3>
              <p className="text-xs text-[#4B5952]">
                Independent interactive screening tool. Experiment with formatting, one-character edits, and shelter matching without altering simulated balances, cases, or receipts.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-1.5">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => {
                setTryRefA('care / 70519')
                setTryRefB('CARE-70519')
                setTryShelterA('South')
                setTryShelterB('North')
              }}
            >
              Formatted match
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => {
                setTryRefA('CARE-70519')
                setTryRefB('CARE-70518')
                setTryShelterA('North')
                setTryShelterB('North')
              }}
            >
              One edit
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => {
                setTryRefA('CARE-70519')
                setTryRefB('CARE-70587')
                setTryShelterA('North')
                setTryShelterB('North')
              }}
            >
              No match
            </Button>
            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={() => {
                setTryRefA('CARE-70519')
                setTryRefB('CARE-70518')
                setTryPet('Luna')
                setTryShelterA('North')
                setTryShelterB('North')
                setTryCategory('Care')
              }}
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <label htmlFor="try-ref-a" className="block text-xs font-medium text-[#1A2420]">
              Incoming reference
            </label>
            <Input
              id="try-ref-a"
              value={tryRefA}
              onChange={(e) => setTryRefA(e.target.value)}
              className="mt-1 font-mono-code"
            />
          </div>

          <div>
            <label htmlFor="try-ref-b" className="block text-xs font-medium text-[#1A2420]">
              Existing reference
            </label>
            <Input
              id="try-ref-b"
              value={tryRefB}
              onChange={(e) => setTryRefB(e.target.value)}
              className="mt-1 font-mono-code"
            />
          </div>

          <div>
            <label htmlFor="try-shelter-b" className="block text-xs font-medium text-[#1A2420]">
              Existing shelter
            </label>
            <Input
              id="try-shelter-b"
              value={tryShelterB}
              onChange={(e) => setTryShelterB(e.target.value)}
              className="mt-1"
            />
          </div>

          <div>
            <label htmlFor="try-pet" className="block text-xs font-medium text-[#1A2420]">
              Pet &amp; category (shared)
            </label>
            <Input
              id="try-pet"
              value={tryPet}
              onChange={(e) => setTryPet(e.target.value)}
              className="mt-1"
            />
          </div>
        </div>

        <div className="rounded-md border border-[#E4DDD0] bg-[#FAF7F2] p-4 text-xs text-[#1A2420]">
          <InvoiceReview
            candidate={{
              invoice: tryRefA,
              pet: tryPet,
              shelter: tryShelterA,
              category: tryCategory,
            }}
            history={[
              {
                invoice: tryRefB,
                pet: tryPet,
                shelter: tryShelterB,
                category: tryCategory,
              },
            ]}
          />
        </div>
      </section>
    </section>
  )
}
