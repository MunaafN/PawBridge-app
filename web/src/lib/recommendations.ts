import {
  recommend,
  type Bill14,
  type Care14,
  type Preference14,
  type Species14,
  type Taste14,
} from '../../../recommend.mjs'
import type { AnimalCase, AnimalSpecies } from '@/data/seedCases'

export { recommend }
export type { Bill14, Care14, Preference14, Species14, Taste14 }

export interface RecommendedBill {
  animalCase: AnimalCase
  reasons: string[]
  donor: number
  match: number
}

export function mapCategoryToCare14(category: string): Care14 | 'unknown' {
  const normalized = category.trim()
  switch (normalized) {
    case 'Veterinary Care':
      return 'vet'
    case 'Preventive Care':
      return 'preventive'
    case 'Recovery Care':
      return 'recovery'
    case 'Nutrition & Supplies':
      return 'nutrition'
    case 'Other':
      return 'other'
    default:
      return 'unknown'
  }
}

export function mapSpeciesToTaste(species: AnimalSpecies | undefined): Species14 | 'unknown' {
  if (species === 'cat' || species === 'dog' || species === 'other') {
    return species
  }
  return 'unknown'
}

export function toTasteEntry(animalCase: AnimalCase): Taste14 {
  return {
    species: mapSpeciesToTaste(animalCase.species),
    category: mapCategoryToCare14(animalCase.category),
  }
}

export function getRecommendations(
  cases: AnimalCase[],
  gift: number,
  pool: number,
  preferences: Preference14,
  history: Taste14[],
  views: Record<string, number>,
): { items: RecommendedBill[]; isDeadlineFallback: boolean } {
  const bills: Bill14[] = cases.map((c) => ({
    id: c.id,
    status: c.status,
    gap: c.remainingRM,
    days: c.daysLeft,
    skips: c.eligibleSkips ?? 0,
    views: views[c.id] ?? 0,
    species: mapSpeciesToTaste(c.species),
    category: mapCategoryToCare14(c.category),
  }))

  const cleanPrefs: Preference14 = {}
  if (preferences.species) cleanPrefs.species = preferences.species
  if (preferences.category) cleanPrefs.category = preferences.category

  const isDeadlineFallback =
    !cleanPrefs.species && !cleanPrefs.category && history.length === 0

  const rawResults = recommend(bills, gift, pool, cleanPrefs, history)
  const caseById = new Map(cases.map((c) => [c.id, c]))

  const items: RecommendedBill[] = []
  for (const r of rawResults) {
    const matched = caseById.get(r.id)
    if (!matched) continue
    const reasons = r.reasons.map((reason) =>
      reason === 'Low exposure in this demo'
        ? 'Shown less often in this browser'
        : reason,
    )
    items.push({
      animalCase: matched,
      reasons,
      donor: r.donor,
      match: r.match,
    })
  }

  return { items, isDeadlineFallback }
}
