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
