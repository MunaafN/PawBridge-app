import type { AnimalCase } from '@/data/seedCases'
import type { SimulationReceipt } from '@/components/ReceiptView'
import type { ReviewRow } from '@/review/screen.mjs'

export function normalizeInvoiceKey(s: string): string {
  return s
    .normalize('NFKC')
    .toLowerCase()
    .replace(/[\s._/-]+/gu, '')
}

export function toReviewRow(c: AnimalCase): ReviewRow {
  return {
    invoice: c.invoiceId,
    pet: c.name,
    shelter: c.shelter,
    category: c.category,
  }
}

export function buildLocalInvoiceHistory(
  cases: AnimalCase[],
  receipts: SimulationReceipt[],
  excludeCaseId?: string,
): Array<{ row: ReviewRow; id: string; source: 'queue' | 'archived-receipt' }> {
  const seenIds = new Set<string>()
  const result: Array<{
    row: ReviewRow
    id: string
    source: 'queue' | 'archived-receipt'
  }> = []

  for (const c of cases) {
    if (c.id === excludeCaseId) continue
    if (seenIds.has(c.id)) continue
    seenIds.add(c.id)
    result.push({ row: toReviewRow(c), id: c.id, source: 'queue' })
  }

  for (const r of receipts) {
    for (const item of r.items) {
      if (item.id === excludeCaseId) continue
      if (seenIds.has(item.id)) continue
      seenIds.add(item.id)
      result.push({ row: toReviewRow(item), id: item.id, source: 'archived-receipt' })
    }
  }

  return result
}
