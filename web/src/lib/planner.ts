import { earliest, plan, quote, type PlanQuote, type PlannerRow } from '../../../planner.mjs'
import type { AnimalCase } from '@/data/seedCases'

export { earliest, plan, quote }
export type { PlanQuote, PlannerRow }

export type StrategyKey = 'optimized' | 'earliest'

export interface ComputedPlan {
  strategy: StrategyKey
  label: string
  cases: AnimalCase[]
  quote: PlanQuote
  totalPoints: number
}

/**
 * Deadline-based policy weights matching model.py and planner.mjs:
 * 4 points if due within 2 days, 2 if due within 7 days, otherwise 1.
 * Scores refer only to deadlines, never medical priority.
 */
export function getDeadlineWeight(daysLeft: number): number {
  if (daysLeft <= 2) return 4
  if (daysLeft <= 7) return 2
  return 1
}

export function computeBothPlans(
  eligibleCases: AnimalCase[],
  gift: number,
  pool: number,
): { optimized: ComputedPlan; earliest: ComputedPlan } {
  const rows: PlannerRow[] = eligibleCases.map((c) => [c.remainingRM, c.daysLeft])

  const optQuote = quote(rows, gift, pool)
  const earQuote = earliest(rows, gift, pool)

  const mapCases = (ids: number[]) => ids.map((id) => eligibleCases[id]).filter(Boolean)

  const optCases = mapCases(optQuote.ids)
  const earCases = mapCases(earQuote.ids)

  return {
    optimized: {
      strategy: 'optimized',
      label: 'PawBridge Optimized',
      cases: optCases,
      quote: optQuote,
      totalPoints: optCases.reduce((sum, c) => sum + getDeadlineWeight(c.daysLeft), 0),
    },
    earliest: {
      strategy: 'earliest',
      label: 'Earliest Deadline',
      cases: earCases,
      quote: earQuote,
      totalPoints: earCases.reduce((sum, c) => sum + getDeadlineWeight(c.daysLeft), 0),
    },
  }
}
