import { describe, expect, it } from 'vitest'
import type { AnimalCase } from '@/data/seedCases'
import { getRecommendations, recommend } from '@/lib/recommendations'

function makeCase(overrides: Partial<AnimalCase> & { id: string; name: string }): AnimalCase {
  return {
    species: 'dog',
    ageLabel: 'Demo',
    shelter: 'Demo Shelter (Fictional)',
    location: 'Selangor',
    expense: 'Vet checkup',
    category: 'Veterinary Care',
    remainingRM: 25,
    daysLeft: 1,
    dueLabel: 'Due in 1 day',
    invoiceId: `SIM-${overrides.id}`,
    invoiceDateLabel: 'Demo Day -1',
    invoiceLines: [{ description: 'Vet checkup', amountRM: overrides.remainingRM ?? 25 }],
    status: 'open',
    eligibleSkips: 0,
    ...overrides,
  }
}

describe('STEP14.md recommendation acceptance tests', () => {
  it('orders dog due tomorrow first without preferences, cat first with cat selected even with dog history, and returns empty on zero pool', () => {
    const dog = makeCase({ id: 'dog-1', name: 'Buddy', species: 'dog', remainingRM: 25, daysLeft: 1 })
    const cat = makeCase({ id: 'cat-1', name: 'Mimi', species: 'cat', remainingRM: 25, daysLeft: 6 })
    const cases = [dog, cat]

    // No preferences, no history -> deadline fallback: dog first, RM13 donor, RM12 sponsor
    const noPref = getRecommendations(cases, 20, 20, {}, [], {})
    expect(noPref.isDeadlineFallback).toBe(true)
    expect(noPref.items.map((x) => x.animalCase.id)).toEqual(['dog-1', 'cat-1'])
    expect(noPref.items[0].donor).toBe(13)
    expect(noPref.items[0].match).toBe(12)
    expect(noPref.items[1].donor).toBe(13)
    expect(noPref.items[1].match).toBe(12)

    // Cat selected even with recent dog history -> explicit preference overrides history
    const catPref = getRecommendations(
      cases,
      20,
      20,
      { species: 'cat' },
      [{ species: 'dog', category: 'vet' }],
      {},
    )
    expect(catPref.isDeadlineFallback).toBe(false)
    expect(catPref.items.map((x) => x.animalCase.id)).toEqual(['cat-1', 'dog-1'])
    expect(catPref.items[0].donor).toBe(13)
    expect(catPref.items[0].match).toBe(12)

    // Zero pool -> RM25 > RM20 budget -> neither fits
    const zeroPool = getRecommendations(cases, 20, 0, {}, [], {})
    expect(zeroPool.items).toHaveLength(0)
  })

  it('handles unknown tags, empty list, closed cases, and invalid budget', () => {
    const unknownCase = makeCase({
      id: 'unk-1',
      name: 'Shadow',
      species: 'unknown',
      category: 'Unknown',
      remainingRM: 15,
      daysLeft: 3,
    })
    const pendingCase = makeCase({
      id: 'pend-1',
      name: 'PendingPet',
      status: 'pending',
      remainingRM: 15,
      daysLeft: 1,
    })

    const res = getRecommendations([unknownCase, pendingCase], 20, 20, { species: 'cat' }, [], {})
    expect(res.items.map((x) => x.animalCase.id)).toEqual(['unk-1'])

    expect(getRecommendations([], 20, 20, {}, [], {}).items).toEqual([])
    expect(() => recommend([], 0, 20)).toThrow(RangeError)
  })
})
