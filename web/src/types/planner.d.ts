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
