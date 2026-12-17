import { useState } from 'react'
import { ArrowRight, ChevronDown, FileText, MapPin, X } from 'lucide-react'
import type { AnimalCase } from '@/data/seedCases'
import { AnimalIllustration } from '@/components/AnimalIllustration'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { cn } from '@/lib/utils'

const SPRITE_POSITIONS: Record<string, string> = {
  'case-milo': '0% 0%',
  'case-luna': '100% 0%',
  'case-pepper': '0% 100%',
}

const STORIES: Record<string, string> = {
  'case-milo':
    'Milo is recovering from tick fever. His shelter needs help covering a follow-up blood test and a course of antibiotics.',
  'case-luna':
    'Luna is due for a booster vaccine. Her shelter is also treating an ear mite infection so she can rest comfortably.',
  'case-pepper':
    'Pepper needs a deworming treatment and a medicated wash to help his skin recover while he settles into shelter care.',
}

interface PetDetailsDrawerProps {
  pet: AnimalCase | null
  gift: string
  ceiling: number | null
  pool: number | null
  onClose: () => void
  onGift: (next: string) => void
  onReview: (pet: AnimalCase) => void
}

export function PetDetailsDrawer({
  pet,
  gift,
  ceiling,
  pool,
  onClose,
  onGift,
  onReview,
}: PetDetailsDrawerProps) {
  const [customOpen, setCustomOpen] = useState(false)
  const [invoiceExpanded, setInvoiceExpanded] = useState(false)

  if (!pet) return null

  const valid = ceiling !== null && pool !== null
  const sponsorMatch = Math.min(pool ?? 0, Math.floor(pet.remainingRM / 2))
  const donorShare = pet.remainingRM - sponsorMatch
  const shortfall = ceiling !== null && donorShare > ceiling ? donorShare - ceiling : 0
  const unused = ceiling !== null && donorShare <= ceiling ? ceiling - donorShare : 0
  const spritePos = SPRITE_POSITIONS[pet.id]
  const shelterLabel = pet.shelter.replace(/ \(Fictional\)$/, '')
  const dueText = pet.daysLeft === 1 ? 'Due tomorrow' : `Due in ${pet.daysLeft} days`

  return (
    <Dialog
      open={Boolean(pet)}
      onOpenChange={(open) => {
        if (!open) onClose()
      }}
    >
      <DialogContent className="fixed inset-x-0 bottom-0 top-auto max-h-[92vh] w-full max-w-none translate-x-0 translate-y-0 overflow-y-auto rounded-t-3xl rounded-b-none border-[#E4E8E3] bg-[#FCFAF5] p-0 sm:inset-y-0 sm:left-auto sm:right-0 sm:top-0 sm:h-full sm:max-h-none sm:max-w-lg sm:rounded-l-3xl sm:rounded-tr-none">
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-[#E4E8E3] bg-[#FCFAF5]/95 px-6 py-4 backdrop-blur-xs">
          <DialogHeader className="space-y-0.5 text-left">
            <DialogTitle className="font-display text-2xl font-bold text-[#192E26]">
              {pet.name}
            </DialogTitle>
            <DialogDescription className="text-xs text-[#52635C]">
              {pet.species.charAt(0).toUpperCase() + pet.species.slice(1)} • {pet.ageLabel}
            </DialogDescription>
          </DialogHeader>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close pet details"
            className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-[#CBD4CE] bg-white text-[#192E26] hover:bg-[#F7F2E8] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#174C3C]"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="space-y-6 p-6">
          {/* Portrait */}
          <div className="relative aspect-[16/10] w-full overflow-hidden rounded-2xl border border-[#E4E8E3] bg-[#EFE5D4]">
            {spritePos ? (
              <span
                role="img"
                aria-label={`${pet.name}, fictional shelter ${pet.species}`}
                className="pb-portrait-sprite"
                style={{ backgroundPosition: spritePos }}
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center bg-[#F7F2E8]">
                <AnimalIllustration
                  caseId={pet.id}
                  name={pet.name}
                  species={pet.species}
                  className="h-32 w-32"
                />
              </div>
            )}
            <span className="absolute left-3 top-3 rounded-full bg-[#FCFAF5]/95 px-3 py-1 text-xs font-semibold text-[#174C3C] shadow-xs">
              {pet.category} • {dueText}
            </span>
          </div>

          {/* Shelter & Story */}
          <div className="space-y-2">
            <p className="flex items-center gap-1.5 text-sm font-medium text-[#52635C]">
              <MapPin className="h-4 w-4 text-[#174C3C]" aria-hidden="true" />
              <span>
                {shelterLabel} · {pet.location}
              </span>
            </p>
            <p className="text-sm leading-relaxed text-[#192E26]">
              {STORIES[pet.id] ?? pet.expense}
            </p>
          </div>

          {/* Financial Breakdown */}
          <div className="rounded-2xl border border-[#E4E8E3] bg-white p-4 space-y-2.5 text-sm">
            <div className="flex items-center justify-between text-[#52635C]">
              <span>Total care bill</span>
              <span className="font-semibold tabular-nums text-[#192E26]">RM{pet.remainingRM}</span>
            </div>
            <div className="flex items-center justify-between text-[#174C3C]">
              <span>Sponsor contribution</span>
              <span className="font-semibold tabular-nums">−RM{sponsorMatch}</span>
            </div>
            <div className="flex items-center justify-between border-t border-[#E4E8E3] pt-2.5 text-base font-bold text-[#192E26]">
              <span>Your contribution</span>
              <span className="tabular-nums">RM{donorShare}</span>
            </div>
            {valid && shortfall === 0 && (
              <div className="flex items-center justify-between text-xs text-[#52635C]">
                <span>Unused gift limit</span>
                <span className="tabular-nums">RM{unused}</span>
              </div>
            )}
          </div>

          {/* Progressive Disclosure: Itemized Invoice */}
          <div className="rounded-2xl border border-[#E4E8E3] bg-[#F7F2E8]/60">
            <button
              type="button"
              aria-expanded={invoiceExpanded}
              onClick={() => setInvoiceExpanded((v) => !v)}
              className="flex w-full cursor-pointer items-center justify-between px-4 py-3 text-left text-sm font-medium text-[#192E26] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#174C3C]"
            >
              <span className="flex items-center gap-2">
                <FileText className="h-4 w-4 text-[#174C3C]" aria-hidden="true" />
                <span>Itemized mock invoice ({pet.invoiceId})</span>
              </span>
              <ChevronDown
                className={cn('h-4 w-4 transition-transform', invoiceExpanded && 'rotate-180')}
                aria-hidden="true"
              />
            </button>

            {invoiceExpanded && (
              <div className="border-t border-[#E4E8E3] px-4 py-3 space-y-2 text-xs">
                <p className="text-[#52635C]">{pet.invoiceDateLabel} • Fictional simulation record</p>
                {pet.invoiceLines.map((line, idx) => (
                  <div key={idx} className="flex items-center justify-between text-[#192E26]">
                    <span>{line.description}</span>
                    <span className="font-mono-code tabular-nums">RM{line.amountRM}</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Quick Gift Ceiling Controls */}
          <div className="space-y-3">
            <p className="text-xs font-semibold uppercase tracking-wide text-[#52635C]">
              Set your gift limit
            </p>
            <div className="flex flex-wrap gap-2" role="group" aria-label="Gift limit presets">
              {[10, 20, 50].map((amt) => {
                const selected = !customOpen && gift === String(amt)
                return (
                  <button
                    key={amt}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => {
                      setCustomOpen(false)
                      onGift(String(amt))
                    }}
                    className={cn(
                      'min-h-[40px] cursor-pointer rounded-xl border px-4 text-sm font-semibold tabular-nums transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#174C3C]',
                      selected
                        ? 'border-[#174C3C] bg-[#174C3C] text-white'
                        : 'border-[#CBD4CE] bg-white text-[#192E26] hover:bg-[#E5F0E8]',
                    )}
                  >
                    RM{amt}
                  </button>
                )
              })}
              <button
                type="button"
                aria-pressed={customOpen || !['10', '20', '50'].includes(gift)}
                onClick={() => setCustomOpen((v) => !v)}
                className={cn(
                  'min-h-[40px] cursor-pointer rounded-xl border px-4 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#174C3C]',
                  customOpen || !['10', '20', '50'].includes(gift)
                    ? 'border-[#174C3C] bg-[#E5F0E8] text-[#174C3C]'
                    : 'border-[#CBD4CE] bg-white text-[#192E26] hover:bg-[#F7F2E8]',
                )}
              >
                {!customOpen && ceiling && ![10, 20, 50].includes(ceiling)
                  ? `RM${ceiling}`
                  : 'Custom'}
              </button>
            </div>

            {customOpen && (
              <label className="block space-y-1 text-xs font-medium text-[#192E26]">
                <span>Custom gift limit (RM1–1,000)</span>
                <input
                  type="number"
                  min={1}
                  max={1000}
                  step={1}
                  value={gift}
                  onChange={(e) => onGift(e.target.value)}
                  aria-invalid={ceiling === null}
                  className="mt-1 flex h-10 w-full rounded-xl border border-[#CBD4CE] bg-white px-3 text-sm tabular-nums text-[#192E26] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#174C3C]"
                />
              </label>
            )}
          </div>

          {/* Shortfall Action or Review Button */}
          {!valid ? (
            <div role="alert" className="rounded-xl border border-[#A52E2D]/30 bg-[#FDF2F2] p-3 text-xs text-[#A52E2D]">
              Enter whole RM amounts (gift RM1–1,000, sponsor RM0–1,000) before reviewing.
            </div>
          ) : shortfall > 0 ? (
            <div className="rounded-2xl border border-[#F2BC65] bg-[#FEF6E4] p-4 space-y-3">
              <p className="text-sm font-medium text-[#784905]">
                Increase your gift limit by RM{shortfall} to cover this bill.
              </p>
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  setCustomOpen(false)
                  onGift(String(donorShare))
                }}
                className="w-full rounded-xl border-[#784905]/30 bg-white text-[#784905] hover:bg-[#F7F2E8]"
              >
                Set gift limit to RM{donorShare}
              </Button>
            </div>
          ) : (
            <Button
              type="button"
              size="lg"
              onClick={() => onReview(pet)}
              className="w-full rounded-xl bg-[#174C3C] text-base font-semibold text-white hover:bg-[#10382D]"
            >
              <span>Review {pet.name}’s care</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Button>
          )}
        </div>
      </DialogContent>
    </Dialog>
  )
}
