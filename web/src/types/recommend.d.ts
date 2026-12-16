declare module '*recommend.mjs' {
  export type Species14 = 'cat' | 'dog' | 'other'
  export type Care14 = 'vet' | 'preventive' | 'recovery' | 'nutrition' | 'other'
  export type Preference14 = { species?: Species14; category?: Care14 }
  export type Taste14 = {
    species: Species14 | 'unknown'
    category: Care14 | 'unknown'
  }
  export type Bill14 = Taste14 & {
    id: string
    status: string
    gap: number
    days: number
    skips: number
    views: number
  }
  export function recommend(
    cases: readonly Bill14[],
    gift: number,
    pool: number,
    preferences?: Preference14,
    history?: readonly Taste14[],
  ): Array<{ id: string; reasons: string[]; donor: number; match: number }>
}

declare module '*urgent-slot.mjs' {
  import type { Bill14 } from '*recommend.mjs'

  export interface UrgentComparisonResult {
    ranked: Array<{ id: string; reasons: string[]; donor: number; match: number }>
    adjusted: Array<{ id: string; reasons: string[]; donor: number; match: number }>
  }

  export function compareUrgent(
    cases: readonly Bill14[],
    gift: number,
    pool: number,
    species: 'dog' | 'cat',
  ): UrgentComparisonResult
}

declare module '*robustness-results.json' {
  export interface RobustnessScenarioStats {
    lostPreferredOption: number
    urgentSlotChanges: number
    slotPreference: number
    slotUrgent: number
    sessions: number
    noFit: number
    preferenceAvailable: number
    preference: {
      ranker: number
      deadline: number
      differencePP: [number, number, number]
    }
    urgent: {
      ranker: number
      deadline: number
      differencePP: [number, number, number]
    }
    explicitPreference: number
    explicitUrgent: number
    byPreference: {
      dog: number
      cat: number
    }
  }

  const results: {
    dogs: number
    cats: number
    scenarios: Record<string, RobustnessScenarioStats>
    allocation: {
      checked: number
      subsets: number
      moreUrgent: number
      sameUrgent: number
      fewerUrgent: number
    }
  }
  export default results
}
