import { SEED_CASES, type AnimalCase, type CaseStatus } from '@/data/seedCases'
import type { StrategyKey } from '@/lib/planner'
import type { SimulationReceipt } from '@/components/ReceiptView'

export const STORAGE_KEY = 'pawbridge.sim.v2'
export const MAX_CASES = 100

export interface PersistedState {
  version: 2
  cases: AnimalCase[]
  giftInput: string
  startingPool: number
  poolInput: string
  hasConfirmedOnce: boolean
  receipts: SimulationReceipt[]
  selectedStrategy: StrategyKey
  requiredCaseId: string | null
}

const VALID_STATUSES = new Set<CaseStatus>([
  'open',
  'pending',
  'overdue',
  'flagged',
  'funded',
])

export function createDefaultState(): PersistedState {
  return {
    version: 2,
    cases: SEED_CASES.map((c) => ({ ...c })),
    giftInput: '20',
    startingPool: 20,
    poolInput: '20',
    hasConfirmedOnce: false,
    receipts: [],
    selectedStrategy: 'optimized',
    requiredCaseId: null,
  }
}

function isValidCase(item: unknown): item is AnimalCase {
  if (!item || typeof item !== 'object') return false
  const c = item as Record<string, unknown>
  return (
    typeof c.id === 'string' &&
    c.id.trim().length > 0 &&
    typeof c.name === 'string' &&
    c.name.trim().length > 0 &&
    (c.species === 'dog' || c.species === 'cat') &&
    typeof c.shelter === 'string' &&
    c.shelter.trim().length > 0 &&
    typeof c.expense === 'string' &&
    c.expense.trim().length > 0 &&
    typeof c.category === 'string' &&
    typeof c.invoiceId === 'string' &&
    c.invoiceId.trim().length > 0 &&
    typeof c.remainingRM === 'number' &&
    Number.isInteger(c.remainingRM) &&
    c.remainingRM >= 1 &&
    c.remainingRM <= 100000 &&
    typeof c.daysLeft === 'number' &&
    Number.isInteger(c.daysLeft) &&
    c.daysLeft >= 1 &&
    c.daysLeft <= 365 &&
    typeof c.status === 'string' &&
    VALID_STATUSES.has(c.status as CaseStatus) &&
    Array.isArray(c.invoiceLines)
  )
}

function isValidReceipt(item: unknown): item is SimulationReceipt {
  if (!item || typeof item !== 'object') return false
  const r = item as Record<string, unknown>
  return (
    typeof r.receiptId === 'string' &&
    typeof r.createdAt === 'string' &&
    (r.strategy === 'optimized' || r.strategy === 'earliest') &&
    typeof r.strategyLabel === 'string' &&
    typeof r.giftCeiling === 'number' &&
    typeof r.poolBefore === 'number' &&
    typeof r.poolAfter === 'number' &&
    typeof r.totalFunded === 'number' &&
    typeof r.donorShare === 'number' &&
    typeof r.sponsorMatch === 'number' &&
    typeof r.unusedGift === 'number' &&
    Array.isArray(r.items)
  )
}

export function loadPersistedState(): {
  state: PersistedState
  corruptRecovered: boolean
} {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) {
      return { state: createDefaultState(), corruptRecovered: false }
    }
    const parsed = JSON.parse(raw) as Record<string, unknown>
    if (
      !parsed ||
      typeof parsed !== 'object' ||
      parsed.version !== 2 ||
      !Array.isArray(parsed.cases) ||
      parsed.cases.length === 0 ||
      parsed.cases.length > MAX_CASES ||
      !parsed.cases.every(isValidCase) ||
      typeof parsed.giftInput !== 'string' ||
      typeof parsed.startingPool !== 'number' ||
      !Number.isInteger(parsed.startingPool) ||
      parsed.startingPool < 0 ||
      parsed.startingPool > 1000 ||
      typeof parsed.poolInput !== 'string' ||
      typeof parsed.hasConfirmedOnce !== 'boolean' ||
      !Array.isArray(parsed.receipts) ||
      !parsed.receipts.every(isValidReceipt) ||
      (parsed.selectedStrategy !== 'optimized' && parsed.selectedStrategy !== 'earliest')
    ) {
      window.localStorage.removeItem(STORAGE_KEY)
      return { state: createDefaultState(), corruptRecovered: true }
    }

    const requiredCaseId =
      typeof parsed.requiredCaseId === 'string' ? parsed.requiredCaseId : null

    return {
      state: {
        version: 2,
        cases: parsed.cases,
        giftInput: parsed.giftInput,
        startingPool: parsed.startingPool,
        poolInput: parsed.poolInput,
        hasConfirmedOnce: parsed.hasConfirmedOnce,
        receipts: parsed.receipts,
        selectedStrategy: parsed.selectedStrategy,
        requiredCaseId,
      },
      corruptRecovered: false,
    }
  } catch {
    try {
      window.localStorage.removeItem(STORAGE_KEY)
    } catch {
      // ignore storage errors
    }
    return { state: createDefaultState(), corruptRecovered: true }
  }
}

export function savePersistedState(state: PersistedState): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
  } catch {
    // ignore quota/private-mode errors gracefully
  }
}

export function clearPersistedState(): void {
  try {
    window.localStorage.removeItem(STORAGE_KEY)
  } catch {
    // ignore
  }
}
