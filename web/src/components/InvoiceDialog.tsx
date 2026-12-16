import { FileText } from 'lucide-react'
import type { AnimalCase } from '@/data/seedCases'
import { Badge } from '@/components/ui/badge'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'

interface InvoiceDialogProps {
  animalCase: AnimalCase | null
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function InvoiceDialog({
  animalCase,
  open,
  onOpenChange,
}: InvoiceDialogProps) {
  if (!animalCase) return null

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <div className="flex items-center gap-2">
            <Badge variant="amber">Simulation • Fictional Invoice</Badge>
            <span className="font-mono-code text-xs text-[#4B5952]">
              {animalCase.invoiceId}
            </span>
          </div>
          <DialogTitle className="pt-1">
            {animalCase.name} — Mock Expense Invoice
          </DialogTitle>
          <DialogDescription>
            {animalCase.shelter} • {animalCase.location}
          </DialogDescription>
        </DialogHeader>

        <div className="mt-4 space-y-3 rounded-md border border-[#E4DDD0] bg-white p-4 text-sm">
          <div className="flex justify-between text-xs text-[#4B5952]">
            <span>{animalCase.invoiceDateLabel}</span>
            <span>{animalCase.dueLabel}</span>
          </div>

          <div className="border-t border-[#E4DDD0] pt-3">
            <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-[#4B5952]">
              Mock Line Items
            </p>
            <ul className="space-y-2">
              {animalCase.invoiceLines.map((line) => (
                <li
                  key={line.description}
                  className="flex items-center justify-between text-[#1A2420]"
                >
                  <span>{line.description}</span>
                  <span className="font-mono-code tabular-nums font-medium">
                    RM{line.amountRM}
                  </span>
                </li>
              ))}
            </ul>
          </div>

          <div className="flex items-center justify-between border-t border-[#E4DDD0] pt-3 font-semibold text-[#1A2420]">
            <span>Remaining Open Balance</span>
            <span className="font-mono-code tabular-nums text-base text-[#1B4332]">
              RM{animalCase.remainingRM}
            </span>
          </div>
        </div>

        <p className="mt-3 flex items-start gap-2 text-xs text-[#4B5952]">
          <FileText className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#B45309]" />
          <span>
            This invoice is synthetic sample data for the PawBridge hackathon demo. No real shelter or payment is involved.
          </span>
        </p>
      </DialogContent>
    </Dialog>
  )
}
