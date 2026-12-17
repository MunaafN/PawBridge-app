import { useState } from 'react'
import { ArrowLeft, Check, CheckCircle2, Copy, Printer, RotateCcw, Share2 } from 'lucide-react'
import type { AnimalCase } from '@/data/seedCases'
import type { StrategyKey } from '@/lib/planner'
import { SleepingCatSvg } from '@/components/PawBridgeBrand'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'

export interface SimulationReceipt {
  receiptId: string
  createdAt: string
  strategy: StrategyKey
  strategyLabel: string
  giftCeiling: number
  poolBefore: number
  poolAfter: number
  totalFunded: number
  donorShare: number
  sponsorMatch: number
  unusedGift: number
  items: AnimalCase[]
}

interface ReceiptViewProps {
  receipts: SimulationReceipt[]
  onBackToPlanner: () => void
  onResetDemo: () => void
}

function buildAnonymizedShareText(receipt: SimulationReceipt): string {
  const billCount = receipt.items.length
  const billLabel = billCount === 1 ? '1 fictional shelter bill' : `${billCount} fictional shelter bills`
  return `[Simulation • no money moves] Using PawBridge (${receipt.strategyLabel}), a RM${receipt.donorShare} donor share + RM${receipt.sponsorMatch} demo sponsor match completed ${billLabel} (RM${receipt.totalFunded} total). Fictional demo only.`
}

export function ReceiptView({
  receipts,
  onBackToPlanner,
  onResetDemo,
}: ReceiptViewProps) {
  const [shareOpenId, setShareOpenId] = useState<string | null>(null)
  const [copiedId, setCopiedId] = useState<string | null>(null)

  const handleCopyShare = async (receipt: SimulationReceipt) => {
    const text = buildAnonymizedShareText(receipt)
    try {
      await navigator.clipboard.writeText(text)
      setCopiedId(receipt.receiptId)
      setTimeout(() => setCopiedId((prev) => (prev === receipt.receiptId ? null : prev)), 2500)
    } catch {
      // Fallback: leave text visible in the textarea for manual copy
    }
  }

  if (receipts.length === 0) {
    return (
      <section className="mx-auto max-w-2xl rounded-3xl border border-[#E4E8E3] bg-white p-8 text-center sm:p-10">
        <SleepingCatSvg className="mx-auto mb-3 h-20 w-28" />
        <Badge variant="amber" className="mb-3">
          Simulation • no money moves
        </Badge>
        <h2 className="pb-card-title text-[#192E26]">
          No simulated receipts yet
        </h2>
        <p className="mt-2 text-sm text-[#52635C]">
          Select an allocation plan in the Gift Planner, complete the review step, and confirm a simulated gift to generate a transparent itemized receipt and transaction history.
        </p>
        <div className="mt-6">
          <Button
            type="button"
            onClick={onBackToPlanner}
            className="rounded-xl bg-[#174C3C] text-white hover:bg-[#10382D]"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Go to Gift Planner
          </Button>
        </div>
      </section>
    )
  }

  const totalDonorAll = receipts.reduce((s, r) => s + r.donorShare, 0)
  const totalMatchAll = receipts.reduce((s, r) => s + r.sponsorMatch, 0)
  const totalBillsAll = receipts.reduce((s, r) => s + r.items.length, 0)

  return (
    <section aria-labelledby="receipts-heading" className="mx-auto max-w-3xl space-y-6">
      <div className="no-print flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 id="receipts-heading" className="font-display text-2xl font-semibold text-[#1A2420]">
            Receipts &amp; transaction history
          </h2>
          <p className="text-sm text-[#4B5952]">
            Saved locally in your browser. All receipts and transactions are simulations.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button type="button" variant="outline" size="sm" onClick={() => window.print()}>
            <Printer className="h-4 w-4" />
            Print receipts
          </Button>
          <Button type="button" variant="secondary" size="sm" onClick={onResetDemo}>
            <RotateCcw className="h-4 w-4" />
            Reset demo
          </Button>
          <Button type="button" size="sm" onClick={onBackToPlanner}>
            <ArrowLeft className="h-4 w-4" />
            Back to planner
          </Button>
        </div>
      </div>

      {/* Session Transaction Summary */}
      <div className="grid grid-cols-1 gap-3 rounded-lg border border-[#E4DDD0] bg-white p-4 sm:grid-cols-3">
        <div>
          <p className="text-xs text-[#4B5952]">Simulated transactions</p>
          <p className="font-mono-code tabular-nums mt-0.5 text-lg font-semibold text-[#1A2420]">
            {receipts.length} ({totalBillsAll} {totalBillsAll === 1 ? 'bill' : 'bills'})
          </p>
        </div>
        <div>
          <p className="text-xs text-[#4B5952]">Cumulative donor share</p>
          <p className="font-mono-code tabular-nums mt-0.5 text-lg font-semibold text-[#1B4332]">
            RM{totalDonorAll}
          </p>
        </div>
        <div>
          <p className="text-xs text-[#4B5952]">Cumulative sponsor match</p>
          <p className="font-mono-code tabular-nums mt-0.5 text-lg font-semibold text-[#964509]">
            RM{totalMatchAll}
          </p>
        </div>
      </div>

      <div className="space-y-5">
        {receipts.map((receipt) => {
          const isShareOpen = shareOpenId === receipt.receiptId
          const shareText = buildAnonymizedShareText(receipt)

          return (
            <article
              key={receipt.receiptId}
              className="rounded-lg border border-[#CFC5B4] bg-white p-5 shadow-xs sm:p-6"
            >
              <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#E4DDD0] pb-4">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant="amber">Simulation • no money moves</Badge>
                    <Badge variant="default">
                      <CheckCircle2 className="h-3 w-3" />
                      Confirmed (Local Demo)
                    </Badge>
                  </div>
                  <h3 className="font-display mt-2 text-xl font-semibold text-[#1A2420]">
                    Receipt {receipt.receiptId}
                  </h3>
                  <p className="text-xs text-[#4B5952]">
                    {receipt.createdAt} • Strategy: {receipt.strategyLabel}
                  </p>
                </div>

                <div className="text-left sm:text-right">
                  <p className="text-xs text-[#4B5952]">Total bills completed</p>
                  <p className="font-mono-code tabular-nums text-2xl font-semibold text-[#1B4332]">
                    RM{receipt.totalFunded}
                  </p>
                </div>
              </div>

              <div className="mt-4">
                <h4 className="mb-2 text-xs font-semibold uppercase tracking-wide text-[#4B5952]">
                  Funded Fictional Expenses
                </h4>
                <div className="divide-y divide-[#E4DDD0] rounded-md border border-[#E4DDD0] bg-[#FAF7F2]">
                  {receipt.items.map((item) => (
                    <div
                      key={item.id}
                      className="flex flex-col justify-between gap-1 px-4 py-3 sm:flex-row sm:items-center"
                    >
                      <div>
                        <p className="text-sm font-semibold text-[#1A2420]">
                          {item.name} — {item.expense}
                        </p>
                        <p className="text-xs text-[#4B5952]">
                          {item.shelter} • Invoice {item.invoiceId} • {item.dueLabel}
                        </p>
                      </div>
                      <span className="font-mono-code tabular-nums text-sm font-semibold text-[#1A2420]">
                        RM{item.remainingRM}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <dl className="mt-4 grid grid-cols-2 gap-3 rounded-md border border-[#E4DDD0] bg-white p-4 text-xs sm:grid-cols-4">
                <div>
                  <dt className="text-[#4B5952]">Donor share</dt>
                  <dd className="font-mono-code tabular-nums mt-0.5 text-base font-semibold text-[#1B4332]">
                    RM{receipt.donorShare}
                  </dd>
                </div>
                <div>
                  <dt className="text-[#4B5952]">Sponsor match used</dt>
                  <dd className="font-mono-code tabular-nums mt-0.5 text-base font-semibold text-[#964509]">
                    RM{receipt.sponsorMatch}
                  </dd>
                </div>
                <div>
                  <dt className="text-[#4B5952]">Unused gift ceiling</dt>
                  <dd className="font-mono-code tabular-nums mt-0.5 text-base font-semibold text-[#4B5952]">
                    RM{receipt.unusedGift}
                  </dd>
                </div>
                <div>
                  <dt className="text-[#4B5952]">Pool balance after</dt>
                  <dd className="font-mono-code tabular-nums mt-0.5 text-base font-semibold text-[#1A2420]">
                    RM{receipt.poolAfter}
                  </dd>
                </div>
              </dl>

              {/* Opt-in share text without identifiers */}
              <div className="no-print mt-4 border-t border-[#E4DDD0] pt-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() =>
                      setShareOpenId(isShareOpen ? null : receipt.receiptId)
                    }
                    className="h-8 px-2.5 text-xs text-[#1B4332]"
                  >
                    <Share2 className="h-3.5 w-3.5" />
                    {isShareOpen ? 'Hide opt-in share text' : 'Opt-in share text (no identifiers)'}
                  </Button>
                </div>

                {isShareOpen && (
                  <div className="mt-2.5 rounded-md border border-[#E4DDD0] bg-[#FAF7F2] p-3">
                    <p className="mb-1.5 text-xs font-medium text-[#4B5952]">
                      Anonymized summary without personal, shelter, or invoice identifiers:
                    </p>
                    <p className="rounded border border-[#E4DDD0] bg-white p-2.5 text-xs text-[#1A2420]">
                      {shareText}
                    </p>
                    <div className="mt-2 flex justify-end">
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => handleCopyShare(receipt)}
                        className="h-7 text-xs"
                      >
                        {copiedId === receipt.receiptId ? (
                          <>
                            <Check className="h-3 w-3 text-[#1B4332]" />
                            Copied
                          </>
                        ) : (
                          <>
                            <Copy className="h-3 w-3" />
                            Copy share text
                          </>
                        )}
                      </Button>
                    </div>
                  </div>
                )}
              </div>

              <p className="mt-3 text-xs text-[#56665C]">
                Fictional demonstration receipt saved locally in your browser. No real payment was processed, no card details were collected, and no shared balances exist.
              </p>
            </article>
          )
        })}
      </div>
    </section>
  )
}
