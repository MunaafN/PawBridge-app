declare module '*planner.mjs' {
  export type PlannerRow = [remainingRM: number, daysLeft: number]

  export interface PlanQuote {
    ids: number[]
    total: number
    match: number
    donor: number
    unused: number
  }

  export function plan(rows: PlannerRow[], budget: number): number[]
  export function quote(rows: PlannerRow[], gift: number, pool: number): PlanQuote
  export function earliest(rows: PlannerRow[], gift: number, pool: number): PlanQuote
}

declare module '*fair.mjs' {
  export type FairRows = ReadonlyArray<readonly [number, number]>

  export interface FairPlanQuote {
    ids: number[]
    total: number
    match: number
    donor: number
    unused: number
  }

  export function fairQuote(
    rows: FairRows,
    gift: number,
    pool: number,
    skips?: readonly number[],
  ): FairPlanQuote

  export function nextSkips(
    rows: FairRows,
    skips: readonly number[],
    gift: number,
    pool: number,
    selected: readonly number[],
    restricted?: boolean,
  ): (number | null)[]
}
