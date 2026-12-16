import { SEED_CASES, type AnimalCase, type CaseStatus } from '@/data/seedCases'
import type { StrategyKey } from '@/lib/planner'
import type { SimulationReceipt } from '@/components/ReceiptView'

export const STORAGE_KEY = 'pawbridge.sim.v2'
export const LOCK_NAME = 'pawbridge-sim-state'
export const SYNC_CHANNEL_NAME = 'pawbridge-sim-sync'
export const MAX_CASES = 100

export function generateReceiptId(sequenceNumber: number): string {
  const seq = String(sequenceNumber).padStart(4, '0')
  const suffix =
    typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
      ? crypto.randomUUID().slice(0, 4).toUpperCase()
      : Math.random().toString(36).slice(2, 6).toUpperCase()
  return `SIM-${seq}-${suffix}`
}

export function broadcastStateSync(revision: number): void {
  try {
    if (typeof BroadcastChannel !== 'undefined') {
      const channel = new BroadcastChannel(SYNC_CHANNEL_NAME)
      channel.postMessage({ type: 'state-updated', revision })
      channel.close()
    }
  } catch {
    // Fallback gracefully when BroadcastChannel is unavailable
  }
}

export interface PersistedState {
  version: 2
  revision: number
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
    revision: 0,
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

function isNonNegativeInt(n: unknown): n is number {
  return typeof n === 'number' && Number.isSafeInteger(n) && n >= 0
}

function isPositiveInt(n: unknown): n is number {
  return typeof n === 'number' && Number.isSafeInteger(n) && n >= 1
}

function isNonEmptyString(s: unknown): s is string {
  return typeof s === 'string' && s.trim().length > 0
}

const VALID_STRATEGIES = new Set<StrategyKey>(['optimized', 'earliest', 'fair'])

export function isValidCase(item: unknown): item is AnimalCase {
  if (!item || typeof item !== 'object') return false
  const c = item as Record<string, unknown>
  if (
    !isNonEmptyString(c.id) ||
    !isNonEmptyString(c.name) ||
    (c.species !== 'dog' && c.species !== 'cat') ||
    !isNonEmptyString(c.shelter) ||
    !isNonEmptyString(c.expense) ||
    typeof c.category !== 'string' ||
    !isNonEmptyString(c.invoiceId) ||
    !isPositiveInt(c.remainingRM) ||
    c.remainingRM > 100000 ||
    !isPositiveInt(c.daysLeft) ||
    c.daysLeft > 365 ||
    typeof c.status !== 'string' ||
    !VALID_STATUSES.has(c.status as CaseStatus) ||
    !Array.isArray(c.invoiceLines)
  ) {
    return false
  }

  if (c.eligibleSkips !== undefined) {
    if (!isNonNegativeInt(c.eligibleSkips) || c.eligibleSkips > 3) {
      return false
    }
  }

  return c.invoiceLines.every((line) => {
    if (!line || typeof line !== 'object') return false
    const l = line as Record<string, unknown>
    return isNonEmptyString(l.description) && isPositiveInt(l.amountRM)
  })
}

export function isValidReceipt(item: unknown): item is SimulationReceipt {
  if (!item || typeof item !== 'object') return false
  const r = item as Record<string, unknown>
  if (
    !isNonEmptyString(r.receiptId) ||
    !isNonEmptyString(r.createdAt) ||
    typeof r.strategy !== 'string' ||
    !VALID_STRATEGIES.has(r.strategy as StrategyKey) ||
    !isNonEmptyString(r.strategyLabel) ||
    !isPositiveInt(r.giftCeiling) ||
    r.giftCeiling > 1000 ||
    !isNonNegativeInt(r.poolBefore) ||
    r.poolBefore > 1000 ||
    !isNonNegativeInt(r.poolAfter) ||
    r.poolAfter > 1000 ||
    !isPositiveInt(r.totalFunded) ||
    !isNonNegativeInt(r.donorShare) ||
    !isNonNegativeInt(r.sponsorMatch) ||
    !isNonNegativeInt(r.unusedGift) ||
    !Array.isArray(r.items) ||
    r.items.length === 0 ||
    !r.items.every(isValidCase)
  ) {
    return false
  }

  // Enforce mathematical & financial invariants
  if (r.donorShare + r.sponsorMatch !== r.totalFunded) return false
  if (r.donorShare + r.unusedGift !== r.giftCeiling) return false
  if (r.poolBefore - r.sponsorMatch !== r.poolAfter) return false
  if (r.sponsorMatch > r.poolBefore) return false
  if (r.sponsorMatch > Math.floor(r.totalFunded / 2)) return false

  const itemsSum = r.items.reduce((sum, itemCase) => sum + itemCase.remainingRM, 0)
  if (itemsSum !== r.totalFunded) return false

  // No duplicate case or invoice IDs within a single receipt
  const itemIds = new Set<string>()
  const itemInvoices = new Set<string>()
  for (const itemCase of r.items) {
    const invKey = itemCase.invoiceId.trim().toLowerCase()
    if (itemIds.has(itemCase.id) || itemInvoices.has(invKey)) return false
    itemIds.add(itemCase.id)
    itemInvoices.add(invKey)
  }

  return true
}

function hasValidCaseUniqueness(cases: AnimalCase[]): boolean {
  const ids = new Set<string>()
  const invoiceIds = new Set<string>()
  for (const c of cases) {
    const invKey = c.invoiceId.trim().toLowerCase()
    if (ids.has(c.id) || invoiceIds.has(invKey)) return false
    ids.add(c.id)
    invoiceIds.add(invKey)
  }
  return true
}

function hasValidReceiptHistory(
  receipts: SimulationReceipt[],
  startingPool: number,
  hasConfirmedOnce: boolean,
  poolInput: string,
): boolean {
  const receiptIds = new Set<string>()
  for (const r of receipts) {
    if (receiptIds.has(r.receiptId)) return false
    receiptIds.add(r.receiptId)
  }

  if (hasConfirmedOnce && receipts.length === 0) return false
  if (!hasConfirmedOnce && receipts.length > 0) return false

  if (receipts.length > 0) {
    // Receipts are stored newest-first: [newest, ..., oldest]
    const oldest = receipts[receipts.length - 1]
    if (oldest.poolBefore !== startingPool) return false

    for (let i = receipts.length - 1; i > 0; i--) {
      if (receipts[i].poolAfter !== receipts[i - 1].poolBefore) return false
    }

    const totalMatchUsed = receipts.reduce((s, r) => s + r.sponsorMatch, 0)
    if (totalMatchUsed > startingPool) return false

    const expectedRemaining = startingPool - totalMatchUsed
    if (receipts[0].poolAfter !== expectedRemaining) return false

    if (hasConfirmedOnce && poolInput.trim() !== String(expectedRemaining)) {
      return false
    }
  }

  return true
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
    const revision =
      typeof parsed?.revision === 'number' &&
      Number.isSafeInteger(parsed.revision) &&
      parsed.revision >= 0
        ? parsed.revision
        : 0

    if (
      !parsed ||
      typeof parsed !== 'object' ||
      parsed.version !== 2 ||
      !Array.isArray(parsed.cases) ||
      parsed.cases.length === 0 ||
      parsed.cases.length > MAX_CASES ||
      !parsed.cases.every(isValidCase) ||
      !hasValidCaseUniqueness(parsed.cases) ||
      typeof parsed.giftInput !== 'string' ||
      !isNonNegativeInt(parsed.startingPool) ||
      parsed.startingPool > 1000 ||
      typeof parsed.poolInput !== 'string' ||
      typeof parsed.hasConfirmedOnce !== 'boolean' ||
      !Array.isArray(parsed.receipts) ||
      !parsed.receipts.every(isValidReceipt) ||
      !hasValidReceiptHistory(
        parsed.receipts,
        parsed.startingPool,
        parsed.hasConfirmedOnce,
        parsed.poolInput,
      ) ||
      typeof parsed.selectedStrategy !== 'string' ||
      !VALID_STRATEGIES.has(parsed.selectedStrategy as StrategyKey)
    ) {
      window.localStorage.removeItem(STORAGE_KEY)
      return { state: createDefaultState(), corruptRecovered: true }
    }

    const requiredCaseId =
      typeof parsed.requiredCaseId === 'string' ? parsed.requiredCaseId : null

    // Migrate legacy cases without eligibleSkips to 0 cleanly
    const migratedCases: AnimalCase[] = parsed.cases.map((c) => ({
      ...c,
      eligibleSkips: c.eligibleSkips ?? 0,
    }))
    const migratedReceipts: SimulationReceipt[] = parsed.receipts.map((r) => ({
      ...r,
      items: r.items.map((item) => ({
        ...item,
        eligibleSkips: item.eligibleSkips ?? 0,
      })),
    }))

    return {
      state: {
        version: 2,
        revision,
        cases: migratedCases,
        giftInput: parsed.giftInput,
        startingPool: parsed.startingPool,
        poolInput: parsed.poolInput,
        hasConfirmedOnce: parsed.hasConfirmedOnce,
        receipts: migratedReceipts,
        selectedStrategy: parsed.selectedStrategy as StrategyKey,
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

export function savePersistedState(state: PersistedState): {
  ok: boolean
  error?: string
} {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
    return { ok: true }
  } catch {
    return {
      ok: false,
      error: 'Unable to save simulation state to browser localStorage (storage may be full or disabled).',
    }
  }
}

export function clearPersistedState(): void {
  try {
    window.localStorage.removeItem(STORAGE_KEY)
  } catch {
    // ignore
  }
}

/**
 * Serializes cross-tab mutations using Web Locks API when supported,
 * falling back to direct execution in environments without navigator.locks.
 */
export async function commitWithLock<T>(task: () => Promise<T> | T): Promise<T> {
  if (typeof navigator !== 'undefined' && navigator.locks?.request) {
    return navigator.locks.request(LOCK_NAME, async () => await task())
  }
  return await task()
}
