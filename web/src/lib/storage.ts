import { SEED_CASES, type AnimalCase, type AnimalSpecies, type CaseStatus } from '@/data/seedCases'
import type { StrategyKey } from '@/lib/planner'
import type { Preference14, Taste14 } from '@/lib/recommendations'
import type { SimulationReceipt } from '@/components/ReceiptView'

export const STORAGE_KEY = 'pawbridge.sim.v3'
export const LEGACY_STORAGE_KEY = 'pawbridge.sim.v2'
export const PREF_STORAGE_KEY = 'pawbridge.prefs.v1'
export const LOCK_NAME = 'pawbridge-sim-state-v3'
export const SYNC_CHANNEL_NAME = 'pawbridge-sim-sync-v3'
export const MAX_CASES = 100
export const MAX_HISTORY = 5

export interface PersistedState {
  version: 3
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

export interface PreferenceState {
  version: 1
  revision: number
  preferences: Preference14
  optInHistory: boolean
  history: Taste14[]
  views: Record<string, number>
}

const VALID_STATUSES = new Set<CaseStatus>([
  'open',
  'pending',
  'overdue',
  'flagged',
  'funded',
])
const VALID_SPECIES = new Set<AnimalSpecies>(['dog', 'cat', 'other', 'unknown'])
const VALID_STRATEGIES = new Set<StrategyKey>(['optimized', 'earliest', 'fair'])
const VALID_PREF_SPECIES = new Set(['cat', 'dog', 'other'])
const VALID_PREF_CATEGORIES = new Set([
  'vet',
  'preventive',
  'recovery',
  'nutrition',
  'other',
])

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

export function createDefaultState(): PersistedState {
  return {
    version: 3,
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

export function createDefaultPreferenceState(): PreferenceState {
  return {
    version: 1,
    revision: 0,
    preferences: {},
    optInHistory: false,
    history: [],
    views: {},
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

export function isValidCase(item: unknown, allowMissingSpecies = false): item is AnimalCase {
  if (!item || typeof item !== 'object') return false
  const c = item as Record<string, unknown>
  const speciesValid =
    c.species === undefined
      ? allowMissingSpecies
      : typeof c.species === 'string' && VALID_SPECIES.has(c.species as AnimalSpecies)

  if (
    !isNonEmptyString(c.id) ||
    !isNonEmptyString(c.name) ||
    !speciesValid ||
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

export function isValidReceipt(item: unknown, allowMissingSpecies = false): item is SimulationReceipt {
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
    !r.items.every((it) => isValidCase(it, allowMissingSpecies))
  ) {
    return false
  }

  if (r.donorShare + r.sponsorMatch !== r.totalFunded) return false
  if (r.donorShare + r.unusedGift !== r.giftCeiling) return false
  if (r.poolBefore - r.sponsorMatch !== r.poolAfter) return false
  if (r.sponsorMatch > r.poolBefore) return false
  if (r.sponsorMatch > Math.floor(r.totalFunded / 2)) return false

  const itemsSum = r.items.reduce((sum, itemCase) => sum + itemCase.remainingRM, 0)
  if (itemsSum !== r.totalFunded) return false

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

function parseAndValidateState(
  raw: string,
  expectedVersion: 2 | 3,
): { state: PersistedState | null; futureSchema: boolean } {
  try {
    const parsed = JSON.parse(raw) as Record<string, unknown>
    if (!parsed || typeof parsed !== 'object') {
      return { state: null, futureSchema: false }
    }
    if (typeof parsed.version === 'number' && parsed.version > 3) {
      return { state: null, futureSchema: true }
    }
    if (parsed.version !== expectedVersion) {
      return { state: null, futureSchema: false }
    }

    const revision =
      typeof parsed.revision === 'number' &&
      Number.isSafeInteger(parsed.revision) &&
      parsed.revision >= 0
        ? parsed.revision
        : 0

    const allowMissingSpecies = expectedVersion === 2

    if (
      !Array.isArray(parsed.cases) ||
      parsed.cases.length === 0 ||
      parsed.cases.length > MAX_CASES ||
      !parsed.cases.every((c) => isValidCase(c, allowMissingSpecies)) ||
      !hasValidCaseUniqueness(parsed.cases) ||
      typeof parsed.giftInput !== 'string' ||
      !isNonNegativeInt(parsed.startingPool) ||
      parsed.startingPool > 1000 ||
      typeof parsed.poolInput !== 'string' ||
      typeof parsed.hasConfirmedOnce !== 'boolean' ||
      !Array.isArray(parsed.receipts) ||
      !parsed.receipts.every((r) => isValidReceipt(r, allowMissingSpecies)) ||
      !hasValidReceiptHistory(
        parsed.receipts,
        parsed.startingPool,
        parsed.hasConfirmedOnce,
        parsed.poolInput,
      ) ||
      typeof parsed.selectedStrategy !== 'string' ||
      !VALID_STRATEGIES.has(parsed.selectedStrategy as StrategyKey)
    ) {
      return { state: null, futureSchema: false }
    }

    const requiredCaseId =
      typeof parsed.requiredCaseId === 'string' ? parsed.requiredCaseId : null

    const normalizedCases: AnimalCase[] = parsed.cases.map((c) => ({
      ...c,
      species: c.species ?? 'unknown',
      eligibleSkips: c.eligibleSkips ?? 0,
    }))
    const normalizedReceipts: SimulationReceipt[] = parsed.receipts.map((r) => ({
      ...r,
      items: r.items.map((item) => ({
        ...item,
        species: item.species ?? 'unknown',
        eligibleSkips: item.eligibleSkips ?? 0,
      })),
    }))

    return {
      state: {
        version: 3,
        revision: expectedVersion === 2 ? Math.max(1, revision) : revision,
        cases: normalizedCases,
        giftInput: parsed.giftInput,
        startingPool: parsed.startingPool,
        poolInput: parsed.poolInput,
        hasConfirmedOnce: parsed.hasConfirmedOnce,
        receipts: normalizedReceipts,
        selectedStrategy: parsed.selectedStrategy as StrategyKey,
        requiredCaseId,
      },
      futureSchema: false,
    }
  } catch {
    return { state: null, futureSchema: false }
  }
}

export function loadPersistedState(): {
  state: PersistedState
  corruptRecovered: boolean
  migratedFromLegacy: boolean
  futureSchemaDetected: boolean
} {
  try {
    const rawV3 = window.localStorage.getItem(STORAGE_KEY)
    if (rawV3) {
      const { state, futureSchema } = parseAndValidateState(rawV3, 3)
      if (futureSchema) {
        return {
          state: createDefaultState(),
          corruptRecovered: false,
          migratedFromLegacy: false,
          futureSchemaDetected: true,
        }
      }
      if (state) {
        return {
          state,
          corruptRecovered: false,
          migratedFromLegacy: false,
          futureSchemaDetected: false,
        }
      }
      window.localStorage.removeItem(STORAGE_KEY)
      return {
        state: createDefaultState(),
        corruptRecovered: true,
        migratedFromLegacy: false,
        futureSchemaDetected: false,
      }
    }

    // No v3 record exists: attempt one-time migration from legacy v2 key without deleting or mutating v2
    const rawV2 = window.localStorage.getItem(LEGACY_STORAGE_KEY)
    if (rawV2) {
      const { state: migrated } = parseAndValidateState(rawV2, 2)
      if (migrated) {
        savePersistedState(migrated)
        return {
          state: migrated,
          corruptRecovered: false,
          migratedFromLegacy: true,
          futureSchemaDetected: false,
        }
      }
    }

    return {
      state: createDefaultState(),
      corruptRecovered: false,
      migratedFromLegacy: false,
      futureSchemaDetected: false,
    }
  } catch {
    return {
      state: createDefaultState(),
      corruptRecovered: true,
      migratedFromLegacy: false,
      futureSchemaDetected: false,
    }
  }
}

export function savePersistedState(state: PersistedState): {
  ok: boolean
  error?: string
} {
  try {
    const existingRaw = window.localStorage.getItem(STORAGE_KEY)
    if (existingRaw) {
      const parsed = JSON.parse(existingRaw) as { version?: unknown }
      if (typeof parsed?.version === 'number' && parsed.version > 3) {
        return {
          ok: false,
          error: 'Newer storage schema detected; refusing to overwrite.',
        }
      }
    }
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
    return { ok: true }
  } catch {
    return {
      ok: false,
      error: 'Unable to save simulation state to browser localStorage (storage may be full or disabled).',
    }
  }
}

export function loadPreferenceState(): PreferenceState {
  try {
    const raw = window.localStorage.getItem(PREF_STORAGE_KEY)
    if (!raw) return createDefaultPreferenceState()
    const parsed = JSON.parse(raw) as Record<string, unknown>
    if (!parsed || typeof parsed !== 'object' || parsed.version !== 1) {
      return createDefaultPreferenceState()
    }

    const prefsRaw = parsed.preferences as Record<string, unknown> | undefined
    const preferences: Preference14 = {}
    if (prefsRaw && typeof prefsRaw === 'object') {
      if (typeof prefsRaw.species === 'string' && VALID_PREF_SPECIES.has(prefsRaw.species)) {
        preferences.species = prefsRaw.species as Preference14['species']
      }
      if (
        typeof prefsRaw.category === 'string' &&
        VALID_PREF_CATEGORIES.has(prefsRaw.category)
      ) {
        preferences.category = prefsRaw.category as Preference14['category']
      }
    }

    const optInHistory = typeof parsed.optInHistory === 'boolean' ? parsed.optInHistory : false

    const history: Taste14[] = []
    if (Array.isArray(parsed.history)) {
      for (const h of parsed.history.slice(-MAX_HISTORY)) {
        if (h && typeof h === 'object') {
          const item = h as Record<string, unknown>
          const sp =
            typeof item.species === 'string' &&
            (VALID_PREF_SPECIES.has(item.species) || item.species === 'unknown')
              ? (item.species as Taste14['species'])
              : 'unknown'
          const cat =
            typeof item.category === 'string' &&
            (VALID_PREF_CATEGORIES.has(item.category) || item.category === 'unknown')
              ? (item.category as Taste14['category'])
              : 'unknown'
          if (sp !== 'unknown' || cat !== 'unknown') {
            history.push({ species: sp, category: cat })
          }
        }
      }
    }

    const views: Record<string, number> = {}
    if (parsed.views && typeof parsed.views === 'object' && !Array.isArray(parsed.views)) {
      for (const [k, v] of Object.entries(parsed.views as Record<string, unknown>)) {
        if (isNonNegativeInt(v)) {
          views[k] = v
        }
      }
    }

    return {
      version: 1,
      revision: isNonNegativeInt(parsed.revision) ? parsed.revision : 0,
      preferences,
      optInHistory,
      history,
      views,
    }
  } catch {
    return createDefaultPreferenceState()
  }
}

export function savePreferenceState(state: PreferenceState): void {
  try {
    window.localStorage.setItem(PREF_STORAGE_KEY, JSON.stringify(state))
  } catch {
    // Fallback gracefully if optional preference storage fails
  }
}

export function appendTasteHistory(
  current: Taste14[],
  entry: Taste14,
): Taste14[] {
  if (entry.species === 'unknown' && entry.category === 'unknown') {
    return current
  }
  return [...current, entry].slice(-MAX_HISTORY)
}

export async function commitWithLock<T>(task: () => Promise<T> | T): Promise<T> {
  if (typeof navigator !== 'undefined' && navigator.locks?.request) {
    return navigator.locks.request(LOCK_NAME, async () => await task())
  }
  return await task()
}
