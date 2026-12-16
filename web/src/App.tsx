import { useEffect, useMemo, useRef, useState } from 'react'
import { MotionConfig, motion } from 'framer-motion'
import {
  AlertTriangle,
  ArrowRight,
  BookOpen,
  Building2,
  Calculator,
  CheckCircle2,
  Lock,
  Receipt,
  RotateCcw,
  ShieldAlert,
  Users,
  Wallet,
} from 'lucide-react'
import type { AnimalCase, CaseStatus } from '@/data/seedCases'
import {
  computeAllPlans,
  nextSkips,
  type ComputedPlan,
  type PlannerRow,
  type StrategyKey,
} from '@/lib/planner'
import {
  getRecommendations,
  toTasteEntry,
  type Preference14,
} from '@/lib/recommendations'
import {
  appendTasteHistory,
  broadcastStateSync,
  commitWithLock,
  createDefaultPreferenceState,
  createDefaultState,
  generateReceiptId,
  LEGACY_STORAGE_KEY,
  loadPersistedState,
  loadPreferenceState,
  PREF_STORAGE_KEY,
  savePersistedState,
  savePreferenceState,
  STORAGE_KEY,
  SYNC_CHANNEL_NAME,
  type PersistedState,
  type PreferenceState,
} from '@/lib/storage'
import { PawBridgeLogo } from '@/components/AnimalIllustration'
import { CaseCard } from '@/components/CaseCard'
import { CommunityChallenges } from '@/components/CommunityChallenges'
import { FundingBreakdownChart } from '@/components/FundingBreakdownChart'
import { HowItWorksSection } from '@/components/HowItWorksSection'
import { InvoiceDialog } from '@/components/InvoiceDialog'
import { PlanComparison } from '@/components/PlanComparison'
import { ReceiptView, type SimulationReceipt } from '@/components/ReceiptView'
import { RecommendationPanel } from '@/components/RecommendationPanel'
import {
  buildLocalInvoiceHistory,
  toReviewRow,
} from '@/lib/invoiceReviewHelpers'
import { ShelterDashboard } from '@/components/ShelterDashboard'
import { screenInvoice } from '@/review/screen.mjs'
import { SponsorDashboard } from '@/components/SponsorDashboard'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { cn } from '@/lib/utils'

type RouteTab =
  | 'planner'
  | 'challenge'
  | 'shelter'
  | 'sponsor'
  | 'receipts'
  | 'how-it-works'

interface ReviewSnapshot {
  snapshotId: string
  revision: number
  gift: number
  pool: number
  strategy: StrategyKey
  eligibleCaseIds: string[]
  plan: ComputedPlan
}

function parseHashRoute(): {
  route: RouteTab
  challengeId: string | null
  sectionId: string | null
} {
  const rawHash = window.location.hash.replace(/^#\/?/, '')
  const [hash, sectionPart] = rawHash.split('#')
  const sectionId = sectionPart || null
  if (hash === 'challenge') return { route: 'challenge', challengeId: null, sectionId }
  if (hash.startsWith('challenge/')) {
    const id = hash.slice('challenge/'.length).split('/')[0] || null
    return { route: 'challenge', challengeId: id, sectionId }
  }
  if (hash === 'shelter') return { route: 'shelter', challengeId: null, sectionId }
  if (hash === 'sponsor') return { route: 'sponsor', challengeId: null, sectionId }
  if (hash === 'receipts') return { route: 'receipts', challengeId: null, sectionId }
  if (hash === 'how-it-works') return { route: 'how-it-works', challengeId: null, sectionId }
  return { route: 'planner', challengeId: null, sectionId }
}

function validateWholeRM(
  raw: string,
  min: number,
  max: number,
  label: string,
): { value: number | null; error: string | null } {
  const trimmed = raw.trim()
  if (!trimmed) {
    return { value: null, error: `Enter a ${label} between RM${min} and RM${max}.` }
  }
  if (!/^\d+$/.test(trimmed)) {
    return { value: null, error: `${label} must be a whole ringgit integer (no decimals).` }
  }
  const num = Number(trimmed)
  if (!Number.isSafeInteger(num) || num < min || num > max) {
    return { value: null, error: `${label} must be between RM${min} and RM${max}.` }
  }
  return { value: num, error: null }
}

export function App() {
  const initialLoad = useMemo(() => loadPersistedState(), [])
  const initialPrefLoad = useMemo(() => loadPreferenceState(), [])
  const [corruptRecovered, setCorruptRecovered] = useState(
    initialLoad.corruptRecovered,
  )
  const [migratedFromLegacy, setMigratedFromLegacy] = useState(
    initialLoad.migratedFromLegacy,
  )
  const [futureSchemaDetected, setFutureSchemaDetected] = useState(
    initialLoad.futureSchemaDetected,
  )
  const [storageWarning, setStorageWarning] = useState<string | null>(null)

  const initialRoute = useMemo(() => parseHashRoute(), [])
  const [route, setRoute] = useState<RouteTab>(initialRoute.route)
  const [challengeId, setChallengeId] = useState<string | null>(initialRoute.challengeId)
  const [targetSection, setTargetSection] = useState<string | null>(initialRoute.sectionId)
  const [revision, setRevision] = useState<number>(initialLoad.state.revision)
  const [cases, setCases] = useState<AnimalCase[]>(initialLoad.state.cases)
  const [giftInput, setGiftInput] = useState(initialLoad.state.giftInput)
  const [startingPool, setStartingPool] = useState(initialLoad.state.startingPool)
  const [poolInput, setPoolInput] = useState(initialLoad.state.poolInput)
  const [hasConfirmedOnce, setHasConfirmedOnce] = useState(
    initialLoad.state.hasConfirmedOnce,
  )
  const [receipts, setReceipts] = useState<SimulationReceipt[]>(
    initialLoad.state.receipts,
  )
  const [selectedStrategy, setSelectedStrategy] = useState<StrategyKey>(
    initialLoad.state.selectedStrategy,
  )
  const [requiredCaseId, setRequiredCaseId] = useState<string | null>(
    initialLoad.state.requiredCaseId,
  )

  const [prefState, setPrefState] = useState<PreferenceState>(initialPrefLoad)
  const [recOpen, setRecOpen] = useState(false)
  const [frozenViews, setFrozenViews] = useState<Record<string, number>>(
    initialPrefLoad.views,
  )

  const [invoiceCase, setInvoiceCase] = useState<AnimalCase | null>(null)
  const [reviewSnapshot, setReviewSnapshot] = useState<ReviewSnapshot | null>(null)
  const [reviewError, setReviewError] = useState<string | null>(null)
  const [isCommitting, setIsCommitting] = useState(false)
  const committedSnapshotIds = useRef<Set<string>>(new Set())
  const skipNextSave = useRef(false)
  const skipNextPrefSave = useRef(false)

  const applyPersistedState = (next: PersistedState) => {
    skipNextSave.current = true
    setRevision(next.revision)
    setCases(next.cases)
    setGiftInput(next.giftInput)
    setStartingPool(next.startingPool)
    setPoolInput(next.poolInput)
    setHasConfirmedOnce(next.hasConfirmedOnce)
    setReceipts(next.receipts)
    setSelectedStrategy(next.selectedStrategy)
    setRequiredCaseId(next.requiredCaseId)
  }

  useEffect(() => {
    const onHashChange = () => {
      const next = parseHashRoute()
      setRoute(next.route)
      setChallengeId(next.challengeId)
      setTargetSection(next.sectionId)
    }
    window.addEventListener('hashchange', onHashChange)
    return () => window.removeEventListener('hashchange', onHashChange)
  }, [])

  // Scroll to and focus target section (e.g. #/how-it-works#funding-costs) after React renders
  useEffect(() => {
    if (route !== 'how-it-works' || !targetSection) return
    const rafId = requestAnimationFrame(() => {
      const el = document.getElementById(targetSection)
      if (el) {
        if (typeof el.scrollIntoView === 'function') {
          el.scrollIntoView({ behavior: 'auto', block: 'start' })
        }
        el.focus()
      }
    })
    return () => cancelAnimationFrame(rafId)
  }, [route, targetSection])

  const STALE_PREVIEW_MESSAGE =
    'Your funding plan has changed because another tab updated the simulation. Please review the latest allocation before confirming.'

  // Cross-tab synchronization via storage events and BroadcastChannel
  useEffect(() => {
    const syncFromStorage = () => {
      const loaded = loadPersistedState()
      if (loaded.corruptRecovered) {
        setCorruptRecovered(true)
      }
      if (loaded.futureSchemaDetected) {
        setFutureSchemaDetected(true)
      }
      applyPersistedState(loaded.state)
      const latestPrefs = loadPreferenceState()
      skipNextPrefSave.current = true
      setPrefState(latestPrefs)
      setReviewSnapshot((prev) => {
        if (!prev) return null
        setReviewError(STALE_PREVIEW_MESSAGE)
        return prev
      })
    }

    const onStorage = (event: StorageEvent) => {
      // Ignore legacy v2 storage events so older tabs cannot reset or overwrite v3 state
      if (event.key === LEGACY_STORAGE_KEY) return
      if (event.key === PREF_STORAGE_KEY) {
        const latestPrefs = loadPreferenceState()
        skipNextPrefSave.current = true
        setPrefState(latestPrefs)
        return
      }
      if (event.key !== STORAGE_KEY && event.key !== null) return
      syncFromStorage()
    }
    window.addEventListener('storage', onStorage)

    let channel: BroadcastChannel | null = null
    try {
      if (typeof BroadcastChannel !== 'undefined') {
        channel = new BroadcastChannel(SYNC_CHANNEL_NAME)
        channel.onmessage = () => {
          syncFromStorage()
        }
      }
    } catch {
      channel = null
    }

    return () => {
      window.removeEventListener('storage', onStorage)
      if (channel) {
        channel.close()
      }
    }
  }, [])

  // Persist preference state separately
  useEffect(() => {
    if (skipNextPrefSave.current) {
      skipNextPrefSave.current = false
      return
    }
    savePreferenceState(prefState)
  }, [prefState])

  // Persist valid state to localStorage without overwriting newer revisions from another tab
  useEffect(() => {
    if (skipNextSave.current) {
      skipNextSave.current = false
      return
    }
    const stored = loadPersistedState()
    if (!stored.corruptRecovered && stored.state.revision > revision) {
      return
    }

    savePersistedState({
      version: 3,
      revision,
      cases,
      giftInput,
      startingPool,
      poolInput,
      hasConfirmedOnce,
      receipts,
      selectedStrategy,
      requiredCaseId,
    })
  }, [
    revision,
    cases,
    giftInput,
    startingPool,
    poolInput,
    hasConfirmedOnce,
    receipts,
    selectedStrategy,
    requiredCaseId,
  ])

  const navigate = (
    target: RouteTab,
    nextChallengeId: string | null = null,
    nextSectionId: string | null = null,
  ) => {
    if (target === 'challenge') {
      window.location.hash = nextChallengeId ? `#/challenge/${nextChallengeId}` : '#/challenge'
      setRoute('challenge')
      setChallengeId(nextChallengeId)
      setTargetSection(null)
      return
    }
    window.location.hash = nextSectionId ? `#/${target}#${nextSectionId}` : `#/${target}`
    setRoute(target)
    setChallengeId(null)
    setTargetSection(nextSectionId)
  }

  const giftValidation = validateWholeRM(giftInput, 1, 1000, 'Gift ceiling')
  const poolValidation = validateWholeRM(poolInput, 0, 1000, 'Demo sponsor balance')
  const inputsValid = giftValidation.value !== null && poolValidation.value !== null

  const openCases = useMemo(() => cases.filter((c) => c.status === 'open'), [cases])
  const fundedCases = useMemo(() => cases.filter((c) => c.status === 'funded'), [cases])
  const pendingCount = useMemo(
    () => cases.filter((c) => c.status === 'pending').length,
    [cases],
  )
  const excludedCount = useMemo(
    () => cases.filter((c) => c.status === 'overdue' || c.status === 'flagged').length,
    [cases],
  )

  const plannerVisibleCases = useMemo(
    () => [...openCases, ...fundedCases],
    [openCases, fundedCases],
  )

  const eligibleCases = useMemo(() => {
    if (!requiredCaseId) return openCases
    return openCases.filter((c) => c.id === requiredCaseId)
  }, [openCases, requiredCaseId])

  const requiredCaseName = useMemo(() => {
    if (!requiredCaseId) return null
    return openCases.find((c) => c.id === requiredCaseId)?.name ?? null
  }, [openCases, requiredCaseId])

  const plans = useMemo(() => {
    if (!inputsValid || eligibleCases.length === 0) return null
    return computeAllPlans(
      eligibleCases,
      giftValidation.value as number,
      poolValidation.value as number,
    )
  }, [inputsValid, eligibleCases, giftValidation.value, poolValidation.value])

  const activePlan = plans ? plans[selectedStrategy] : null
  const selectedIdsSet = useMemo(
    () => new Set(activePlan ? activePlan.cases.map((c) => c.id) : []),
    [activePlan],
  )

  const recommendationResult = useMemo(() => {
    if (!inputsValid || requiredCaseId !== null) {
      return { items: [], isDeadlineFallback: true }
    }
    return getRecommendations(
      cases,
      giftValidation.value as number,
      poolValidation.value as number,
      prefState.preferences,
      prefState.optInHistory ? prefState.history : [],
      frozenViews,
    )
  }, [
    inputsValid,
    requiredCaseId,
    cases,
    giftValidation.value,
    poolValidation.value,
    prefState.preferences,
    prefState.optInHistory,
    prefState.history,
    frozenViews,
  ])

  const handleToggleRecOpen = () => {
    if (!recOpen) {
      const snapshotViews = { ...prefState.views }
      setFrozenViews(snapshotViews)
      if (inputsValid && requiredCaseId === null) {
        const initialRecs = getRecommendations(
          cases,
          giftValidation.value as number,
          poolValidation.value as number,
          prefState.preferences,
          prefState.optInHistory ? prefState.history : [],
          snapshotViews,
        )
        if (initialRecs.items.length > 0) {
          const nextViews = { ...prefState.views }
          for (const rec of initialRecs.items) {
            nextViews[rec.animalCase.id] = (nextViews[rec.animalCase.id] ?? 0) + 1
          }
          setPrefState((prev) => ({
            ...prev,
            revision: prev.revision + 1,
            views: nextViews,
          }))
        }
      }
      setRecOpen(true)
    } else {
      setRecOpen(false)
    }
  }

  const handleChangePreferences = (next: Preference14) => {
    setPrefState((prev) => ({
      ...prev,
      revision: prev.revision + 1,
      preferences: next,
    }))
  }

  const handleToggleOptInHistory = (nextOptIn: boolean) => {
    setPrefState((prev) => ({
      ...prev,
      revision: prev.revision + 1,
      optInHistory: nextOptIn,
    }))
  }

  const handleClearPreferencesAndHistory = () => {
    setPrefState((prev) => ({
      ...prev,
      revision: prev.revision + 1,
      preferences: {},
      optInHistory: false,
      history: [],
    }))
  }

  const handleReviewRecommendedBill = (animalCase: AnimalCase) => {
    if (!inputsValid) return
    setRequiredCaseId(animalCase.id)
    const restrictedPlans = computeAllPlans(
      [animalCase],
      giftValidation.value as number,
      poolValidation.value as number,
    )
    const chosenPlan = restrictedPlans[selectedStrategy]
    if (chosenPlan.cases.length === 0) return
    setReviewError(null)
    setReviewSnapshot({
      snapshotId: `rev-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      revision,
      gift: giftValidation.value as number,
      pool: poolValidation.value as number,
      strategy: chosenPlan.strategy,
      eligibleCaseIds: [animalCase.id],
      plan: chosenPlan,
    })
  }

  const canConfirm = Boolean(
    inputsValid && activePlan && activePlan.cases.length > 0,
  )

  const handlePoolChange = (nextVal: string) => {
    if (hasConfirmedOnce) return
    setPoolInput(nextVal)
    const parsed = validateWholeRM(nextVal, 0, 1000, 'Demo sponsor balance')
    if (parsed.value !== null) {
      setStartingPool(parsed.value)
    }
  }

  const handleToggleRequire = (caseId: string) => {
    setRequiredCaseId((prev) => (prev === caseId ? null : caseId))
  }

  const handleOpenReview = () => {
    if (!canConfirm || !activePlan || !inputsValid) return
    setReviewError(null)
    setReviewSnapshot({
      snapshotId: `rev-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      revision,
      gift: giftValidation.value as number,
      pool: poolValidation.value as number,
      strategy: activePlan.strategy,
      eligibleCaseIds: eligibleCases.map((c) => c.id),
      plan: activePlan,
    })
  }

  const handleConfirmSimulation = async () => {
    if (!reviewSnapshot || isCommitting) return

    // Guard against double-commits for the same review snapshot
    if (committedSnapshotIds.current.has(reviewSnapshot.snapshotId)) {
      return
    }

    setIsCommitting(true)
    try {
      await commitWithLock(() => {
        if (!inputsValid) {
          setReviewError(
            'Input values are no longer valid. Close this review and fix your gift or pool inputs.',
          )
          return
        }

        // Compare against latest persisted revision across tabs before committing
        const latestStored = loadPersistedState()
        if (latestStored.corruptRecovered) {
          setCorruptRecovered(true)
          applyPersistedState(latestStored.state)
          setReviewError(
            'Stored state was corrupted and reset. Close this dialog and review the refreshed plan.',
          )
          return
        }

        if (latestStored.state.revision !== reviewSnapshot.revision) {
          applyPersistedState(latestStored.state)
          setReviewError(STALE_PREVIEW_MESSAGE)
          return
        }

        const currentGift = giftValidation.value as number
        const currentPool = poolValidation.value as number
        const currentEligibleIds = eligibleCases.map((c) => c.id)

        const inputsChanged =
          currentGift !== reviewSnapshot.gift ||
          currentPool !== reviewSnapshot.pool ||
          currentEligibleIds.length !== reviewSnapshot.eligibleCaseIds.length ||
          currentEligibleIds.some((id, i) => id !== reviewSnapshot.eligibleCaseIds[i])

        if (inputsChanged || eligibleCases.length === 0) {
          setReviewError(
            'This preview is stale because eligible cases or balances changed. Please close and review the updated plan.',
          )
          return
        }

        const recomputed = computeAllPlans(eligibleCases, currentGift, currentPool)[
          reviewSnapshot.strategy
        ]
        const recomputedCaseIds = recomputed.cases.map((c) => c.id)
        const previewCaseIds = reviewSnapshot.plan.cases.map((c) => c.id)

        const planMismatch =
          recomputed.quote.total !== reviewSnapshot.plan.quote.total ||
          recomputed.quote.match !== reviewSnapshot.plan.quote.match ||
          recomputedCaseIds.length !== previewCaseIds.length ||
          recomputedCaseIds.some((id, i) => id !== previewCaseIds[i])

        if (planMismatch || recomputed.cases.length === 0) {
          setReviewError(
            'Recomputed allocation differs from the preview. Please close and review the latest quote.',
          )
          return
        }

        // Compute updated eligibleSkips with PRE-DEDUCTION poolBefore
        const freshRows: PlannerRow[] = eligibleCases.map((c) => [c.remainingRM, c.daysLeft])
        const currentSkips = eligibleCases.map((c) => c.eligibleSkips ?? 0)
        const poolBefore = currentPool
        const updatedSkips = nextSkips(
          freshRows,
          currentSkips,
          currentGift,
          poolBefore,
          recomputed.quote.ids,
          Boolean(requiredCaseId),
        )
        const skipUpdateById = new Map<string, number | null>()
        eligibleCases.forEach((c, idx) => {
          skipUpdateById.set(c.id, updatedSkips[idx])
        })

        // Commit atomically in localStorage and React state
        committedSnapshotIds.current.add(reviewSnapshot.snapshotId)
        const poolAfter = Math.max(0, poolBefore - recomputed.quote.match)
        const fundedIds = new Set(recomputedCaseIds)

        const newReceipt: SimulationReceipt = {
          receiptId: generateReceiptId(receipts.length + 1),
          createdAt: new Date().toLocaleString('en-MY', {
            dateStyle: 'medium',
            timeStyle: 'short',
          }),
          strategy: recomputed.strategy,
          strategyLabel: recomputed.label,
          giftCeiling: currentGift,
          poolBefore,
          poolAfter,
          totalFunded: recomputed.quote.total,
          donorShare: recomputed.quote.donor,
          sponsorMatch: recomputed.quote.match,
          unusedGift: recomputed.quote.unused,
          items: recomputed.cases,
        }

        const nextStartingPool = hasConfirmedOnce ? startingPool : poolBefore
        const nextCases = cases.map((c) => {
          if (!skipUpdateById.has(c.id)) return c
          const nextSkip = skipUpdateById.get(c.id)
          if (nextSkip === null || fundedIds.has(c.id)) {
            return { ...c, status: 'funded' as const }
          }
          return { ...c, eligibleSkips: nextSkip }
        })
        const nextReceipts = [newReceipt, ...receipts]
        const nextRequiredCaseId =
          requiredCaseId && fundedIds.has(requiredCaseId) ? null : requiredCaseId
        const nextRevision = revision + 1

        const nextState: PersistedState = {
          version: 3,
          revision: nextRevision,
          cases: nextCases,
          giftInput,
          startingPool: nextStartingPool,
          poolInput: String(poolAfter),
          hasConfirmedOnce: true,
          receipts: nextReceipts,
          selectedStrategy,
          requiredCaseId: nextRequiredCaseId,
        }

        const writeResult = savePersistedState(nextState)
        if (!writeResult.ok && writeResult.error) {
          setStorageWarning(writeResult.error)
        } else {
          // Record taste history ONLY on confirmed direct selection when opted in
          if (Boolean(requiredCaseId) && prefState.optInHistory && recomputed.cases.length === 1) {
            const nextHist = appendTasteHistory(
              prefState.history,
              toTasteEntry(recomputed.cases[0]),
            )
            const nextPrefs: PreferenceState = {
              ...prefState,
              revision: prefState.revision + 1,
              history: nextHist,
            }
            savePreferenceState(nextPrefs)
            skipNextPrefSave.current = true
            setPrefState(nextPrefs)
          }
          broadcastStateSync(nextRevision)
        }

        applyPersistedState(nextState)
        setReviewSnapshot(null)
        setReviewError(null)
        navigate('receipts')
      })
    } finally {
      setIsCommitting(false)
    }
  }

  const handleAddCase = (newCase: AnimalCase) => {
    setRevision((r) => r + 1)
    setCases((prev) => [...prev, newCase])
  }

  const handleUpdateCaseStatus = (
    caseId: string,
    nextStatus: CaseStatus,
    expectedMatchSignature?: string | null,
  ) => {
    const targetCase = cases.find((c) => c.id === caseId)
    if (!targetCase) return

    if (nextStatus === 'open' && targetCase.status === 'pending') {
      // Hard duplicate check across current cases
      const hasExactDuplicate = cases.some(
        (c) =>
          c.id !== caseId &&
          c.invoiceId.trim().toLowerCase() === targetCase.invoiceId.trim().toLowerCase(),
      )
      if (hasExactDuplicate) {
        setStorageWarning(
          `Cannot approve ${targetCase.name}: duplicate invoice ID "${targetCase.invoiceId}" exists.`,
        )
        return
      }

      // Recheck invoice similarity against fresh local state
      const historyRows = buildLocalInvoiceHistory(cases, receipts, caseId).map(
        (e) => e.row,
      )
      try {
        const freshMatches = screenInvoice(toReviewRow(targetCase), historyRows)
        const freshSignature = freshMatches
          .map((m) => `${m.index}:${m.reason}`)
          .join('|')
        if (freshMatches.length > 0 && expectedMatchSignature !== freshSignature) {
          setStorageWarning(
            `Approval cancelled because local invoice records changed while reviewing ${targetCase.name}. Please review again.`,
          )
          return
        }
      } catch {
        setStorageWarning(
          `Cannot approve ${targetCase.name}: invoice reference is invalid or incomplete.`,
        )
        return
      }
    }

    setRevision((r) => r + 1)
    setCases((prev) =>
      prev.map((c) => (c.id === caseId ? { ...c, status: nextStatus } : c)),
    )
    if (requiredCaseId === caseId && nextStatus !== 'open') {
      setRequiredCaseId(null)
    }
  }

  const handleResetDemo = () => {
    const nextRevision = revision + 1
    const fresh: PersistedState = {
      ...createDefaultState(),
      revision: nextRevision,
    }
    const freshPrefs: PreferenceState = {
      ...createDefaultPreferenceState(),
      revision: prefState.revision + 1,
    }
    savePersistedState(fresh)
    savePreferenceState(freshPrefs)
    skipNextPrefSave.current = true
    setPrefState(freshPrefs)
    setFrozenViews({})
    setRecOpen(false)
    broadcastStateSync(nextRevision)
    applyPersistedState(fresh)
    setReviewSnapshot(null)
    setReviewError(null)
    setCorruptRecovered(false)
    setMigratedFromLegacy(false)
    setFutureSchemaDetected(false)
    setStorageWarning(null)
    navigate('planner')
  }

  const handleExploreMonthlyCosts = () => {
    navigate('how-it-works', null, 'funding-costs')
  }

  const poolRemainingNum =
    poolValidation.value !== null ? poolValidation.value : Math.max(0, startingPool)

  return (
    <MotionConfig reducedMotion="user">
      <div className="flex min-h-screen flex-col overflow-x-hidden bg-[#FAF7F2] text-[#1A2420]">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-50 focus:rounded-md focus:bg-[#1B4332] focus:px-3 focus:py-2 focus:text-xs focus:font-semibold focus:text-white"
        >
          Skip to main content
        </a>
        {/* Top Simulation Banner */}
        <div className="no-print border-b border-[#E4DDD0] bg-[#1B4332] px-4 py-2 text-center text-xs font-medium text-[#FAF7F2]">
          <span className="text-[#E8F0EB]">
            Simulation only. No real money is transferred. Planner data stays in your browser. Shared challenges use temporary server-side storage. All cases and balances are fictional.
          </span>
        </div>

        {/* Navigation Header */}
        <header className="no-print sticky top-0 z-30 border-b border-[#E4DDD0] bg-[#FAF7F2]/95 backdrop-blur-xs">
          <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
            <a
              href="#/planner"
              onClick={(e) => {
                e.preventDefault()
                navigate('planner')
              }}
              className="flex items-center gap-2.5 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B4332]"
            >
              <PawBridgeLogo className="h-8 w-8 shrink-0" />
              <div>
                <span className="font-display text-lg font-semibold tracking-tight text-[#1A2420]">
                  PawBridge
                </span>
                <span className="ml-2 hidden rounded border border-[#F59E0B]/40 bg-[#FEF3C7] px-1.5 py-0.5 text-[11px] font-medium text-[#92400E] sm:inline-block">
                  Simulation
                </span>
              </div>
            </a>

            <nav aria-label="Primary navigation" className="flex flex-wrap items-center gap-1 sm:gap-1.5">
              <button
                type="button"
                aria-current={route === 'planner' ? 'page' : undefined}
                onClick={() => navigate('planner')}
                className={cn(
                  'inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors sm:px-3 sm:text-sm cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B4332]',
                  route === 'planner'
                    ? 'bg-[#1B4332] text-white'
                    : 'text-[#4B5952] hover:bg-[#F3EDE2] hover:text-[#1A2420]',
                )}
              >
                <Calculator className="h-3.5 w-3.5" />
                <span>Planner</span>
              </button>

              <button
                type="button"
                aria-current={route === 'challenge' ? 'page' : undefined}
                onClick={() => navigate('challenge')}
                className={cn(
                  'inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors sm:px-3 sm:text-sm cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B4332]',
                  route === 'challenge'
                    ? 'bg-[#1B4332] text-white'
                    : 'text-[#4B5952] hover:bg-[#F3EDE2] hover:text-[#1A2420]',
                )}
              >
                <Users className="h-3.5 w-3.5" />
                <span>Challenges</span>
              </button>

              <button
                type="button"
                aria-current={route === 'shelter' ? 'page' : undefined}
                onClick={() => navigate('shelter')}
                className={cn(
                  'inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors sm:px-3 sm:text-sm cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B4332]',
                  route === 'shelter'
                    ? 'bg-[#1B4332] text-white'
                    : 'text-[#4B5952] hover:bg-[#F3EDE2] hover:text-[#1A2420]',
                )}
              >
                <Building2 className="h-3.5 w-3.5" />
                <span>Shelter</span>
                {pendingCount > 0 && (
                  <span
                    className={cn(
                      'rounded-full px-1.5 py-0.2 text-[10px] font-semibold',
                      route === 'shelter'
                        ? 'bg-[#FDE68A] text-[#1A2420]'
                        : 'bg-[#FEF3C7] text-[#92400E]',
                    )}
                  >
                    {pendingCount}
                  </span>
                )}
              </button>

              <button
                type="button"
                aria-current={route === 'sponsor' ? 'page' : undefined}
                onClick={() => navigate('sponsor')}
                className={cn(
                  'inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors sm:px-3 sm:text-sm cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B4332]',
                  route === 'sponsor'
                    ? 'bg-[#1B4332] text-white'
                    : 'text-[#4B5952] hover:bg-[#F3EDE2] hover:text-[#1A2420]',
                )}
              >
                <Wallet className="h-3.5 w-3.5" />
                <span>Sponsor</span>
              </button>

              <button
                type="button"
                aria-current={route === 'receipts' ? 'page' : undefined}
                onClick={() => navigate('receipts')}
                className={cn(
                  'inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors sm:px-3 sm:text-sm cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B4332]',
                  route === 'receipts'
                    ? 'bg-[#1B4332] text-white'
                    : 'text-[#4B5952] hover:bg-[#F3EDE2] hover:text-[#1A2420]',
                )}
              >
                <Receipt className="h-3.5 w-3.5" />
                <span>Receipts ({receipts.length})</span>
              </button>

              <button
                type="button"
                aria-current={route === 'how-it-works' ? 'page' : undefined}
                onClick={() => navigate('how-it-works')}
                className={cn(
                  'inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors sm:px-3 sm:text-sm cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B4332]',
                  route === 'how-it-works'
                    ? 'bg-[#1B4332] text-white'
                    : 'text-[#4B5952] hover:bg-[#F3EDE2] hover:text-[#1A2420]',
                )}
              >
                <BookOpen className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Methodology</span>
                <span className="sm:hidden">Method</span>
              </button>
            </nav>
          </div>
        </header>

        {/* Main Content */}
        <main id="main-content" className="mx-auto w-full max-w-5xl flex-1 px-4 py-6 sm:px-6 sm:py-8">
          <div className="sr-only" aria-live="polite">
            {activePlan && inputsValid
              ? `Active plan ${activePlan.label}: ${activePlan.cases.length} ${activePlan.cases.length === 1 ? 'bill' : 'bills'}, total RM${activePlan.quote.total}, donor RM${activePlan.quote.donor}, sponsor match RM${activePlan.quote.match}, unused gift RM${activePlan.quote.unused}.`
              : ''}
          </div>
          {migratedFromLegacy && (
            <div
              role="status"
              className="no-print mb-6 flex items-center justify-between gap-3 rounded-lg border border-[#1B4332]/25 bg-[#E8F0EB] px-4 py-3 text-xs text-[#1A2420]"
            >
              <div className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-[#1B4332]" />
                <span>
                  Migrated existing simulation data from an older browser build. Open tabs running older builds must be refreshed; changes made on old builds after migration remain separate.
                </span>
              </div>
              <button
                type="button"
                onClick={() => setMigratedFromLegacy(false)}
                className="font-semibold text-[#1B4332] underline cursor-pointer"
              >
                Dismiss
              </button>
            </div>
          )}

          {futureSchemaDetected && (
            <div
              role="alert"
              className="no-print mb-6 flex items-center justify-between gap-3 rounded-lg border border-[#F59E0B]/50 bg-[#FEF3C7]/70 px-4 py-3 text-xs text-[#1A2420]"
            >
              <div className="flex items-center gap-2">
                <AlertTriangle className="h-4 w-4 shrink-0 text-[#B45309]" />
                <span>
                  A newer simulation schema was detected in browser storage. Existing saved data was preserved untouched and will not be overwritten.
                </span>
              </div>
              <button
                type="button"
                onClick={() => setFutureSchemaDetected(false)}
                className="font-semibold text-[#92400E] underline cursor-pointer"
              >
                Dismiss
              </button>
            </div>
          )}

          {corruptRecovered && (
            <div
              role="alert"
              className="no-print mb-6 flex items-center justify-between gap-3 rounded-lg border border-[#F59E0B]/50 bg-[#FEF3C7]/70 px-4 py-3 text-xs text-[#1A2420]"
            >
              <div className="flex items-center gap-2">
                <AlertTriangle className="h-4 w-4 shrink-0 text-[#B45309]" />
                <span>
                  Corrupt or inconsistent local browser storage was detected and safely reset to default demo cases.
                </span>
              </div>
              <button
                type="button"
                onClick={() => setCorruptRecovered(false)}
                className="font-semibold text-[#92400E] underline cursor-pointer"
              >
                Dismiss
              </button>
            </div>
          )}

          {storageWarning && (
            <div
              role="status"
              className="no-print mb-6 flex items-center justify-between gap-3 rounded-lg border border-[#CFC5B4] bg-[#F3EDE2] px-4 py-3 text-xs text-[#1A2420]"
            >
              <div className="flex items-center gap-2">
                <AlertTriangle className="h-4 w-4 shrink-0 text-[#B45309]" />
                <span>{storageWarning}</span>
              </div>
              <button
                type="button"
                onClick={() => setStorageWarning(null)}
                className="font-semibold text-[#1B4332] underline cursor-pointer"
              >
                Dismiss
              </button>
            </div>
          )}

          {route === 'challenge' && (
            <CommunityChallenges
              key={challengeId ?? 'landing'}
              challengeId={challengeId}
              onNavigateChallenge={(id) => navigate('challenge', id)}
              onBackToPlanner={() => navigate('planner')}
            />
          )}

          {route === 'shelter' && (
            <ShelterDashboard
              cases={cases}
              receipts={receipts}
              revision={revision}
              onAddCase={handleAddCase}
              onUpdateStatus={handleUpdateCaseStatus}
            />
          )}

          {route === 'sponsor' && (
            <SponsorDashboard
              startingPool={startingPool}
              poolRemaining={poolRemainingNum}
              hasConfirmedOnce={hasConfirmedOnce}
              receipts={receipts}
              onResetDemo={handleResetDemo}
              onExploreMonthlyCosts={handleExploreMonthlyCosts}
            />
          )}

          {route === 'receipts' && (
            <ReceiptView
              receipts={receipts}
              onBackToPlanner={() => navigate('planner')}
              onResetDemo={handleResetDemo}
            />
          )}

          {route === 'how-it-works' && <HowItWorksSection />}

          {route === 'planner' && (
            <motion.div
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.2 }}
              className="space-y-8"
            >
              {/* Workspace Header */}
              <section className="flex flex-col justify-between gap-4 border-b border-[#E4DDD0] pb-6 sm:flex-row sm:items-end">
                <div className="max-w-2xl">
                  <Badge variant="amber" className="mb-2.5">
                    Simulation • no money moves
                  </Badge>
                  <h1 className="font-display text-3xl font-semibold tracking-tight text-[#1A2420] sm:text-4xl">
                    What can RM20 finish today?
                  </h1>
                  <p className="mt-2 text-sm leading-relaxed text-[#4B5952] sm:text-base">
                    Set your gift ceiling and demo sponsor balance to compare how PawBridge’s deadline-weighted optimizer and earliest-deadline sorting complete whole fictional shelter bills.
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    onClick={() => navigate('challenge')}
                  >
                    <Users className="h-3.5 w-3.5" />
                    Community Challenges
                  </Button>
                  {(hasConfirmedOnce ||
                    cases.length !== 3 ||
                    giftInput !== '20' ||
                    poolInput !== '20' ||
                    requiredCaseId !== null) && (
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={handleResetDemo}
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                      Reset demo
                    </Button>
                  )}
                </div>
              </section>

              {/* Budget & Sponsor Pool Inputs */}
              <section
                aria-labelledby="budget-inputs-heading"
                className="rounded-lg border border-[#E4DDD0] bg-white p-5"
              >
                <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h2
                      id="budget-inputs-heading"
                      className="font-display text-lg font-semibold text-[#1A2420]"
                    >
                      Donation budget &amp; sponsor matching
                    </h2>
                    <p className="text-xs text-[#4B5952]">
                      Whole Malaysian Ringgit (RM) only. Sponsor matches up to half of any funded total, limited by the demo pool.
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                  {/* Gift Ceiling */}
                  <div>
                    <label
                      htmlFor="gift-ceiling-input"
                      className="block text-sm font-medium text-[#1A2420]"
                    >
                      Your gift ceiling (RM1–1,000)
                    </label>
                    <div className="relative mt-1.5">
                      <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 font-mono-code text-sm font-medium text-[#4B5952]">
                        RM
                      </span>
                      <Input
                        id="gift-ceiling-input"
                        type="number"
                        inputMode="numeric"
                        min={1}
                        max={1000}
                        step={1}
                        value={giftInput}
                        onChange={(e) => setGiftInput(e.target.value)}
                        aria-invalid={Boolean(giftValidation.error)}
                        aria-describedby="gift-ceiling-help"
                        className={cn(
                          'pl-10 font-mono-code tabular-nums',
                          giftValidation.error && 'border-[#991B1B] focus-visible:ring-[#991B1B]',
                        )}
                      />
                    </div>
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {[10, 20, 35, 50].map((preset) => (
                        <button
                          key={preset}
                          type="button"
                          onClick={() => setGiftInput(String(preset))}
                          className={cn(
                            'rounded border px-2 py-0.5 font-mono-code text-xs transition-colors cursor-pointer',
                            giftInput === String(preset)
                              ? 'border-[#1B4332] bg-[#E8F0EB] font-semibold text-[#1B4332]'
                              : 'border-[#E4DDD0] bg-[#FAF7F2] text-[#4B5952] hover:border-[#CFC5B4]',
                          )}
                        >
                          RM{preset}
                        </button>
                      ))}
                    </div>
                    {giftValidation.error ? (
                      <p
                        id="gift-ceiling-help"
                        role="alert"
                        className="mt-1.5 flex items-center gap-1 text-xs font-medium text-[#991B1B]"
                      >
                        <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
                        {giftValidation.error}
                      </p>
                    ) : (
                      <p id="gift-ceiling-help" className="mt-1.5 text-xs text-[#6E7B74]">
                        Maximum donor contribution for this simulation.
                      </p>
                    )}
                  </div>

                  {/* Sponsor Balance */}
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <label
                        htmlFor="sponsor-pool-input"
                        className="block text-sm font-medium text-[#1A2420]"
                      >
                        Demo sponsor balance (RM0–1,000)
                      </label>
                      {hasConfirmedOnce && (
                        <Badge variant="amber">
                          <Lock className="h-3 w-3" />
                          Locked until reset
                        </Badge>
                      )}
                    </div>
                    <div className="relative mt-1.5">
                      <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 font-mono-code text-sm font-medium text-[#4B5952]">
                        RM
                      </span>
                      <Input
                        id="sponsor-pool-input"
                        type="number"
                        inputMode="numeric"
                        min={0}
                        max={1000}
                        step={1}
                        value={poolInput}
                        disabled={hasConfirmedOnce}
                        onChange={(e) => handlePoolChange(e.target.value)}
                        aria-invalid={Boolean(poolValidation.error)}
                        aria-describedby="sponsor-pool-help"
                        className={cn(
                          'pl-10 font-mono-code tabular-nums',
                          poolValidation.error && 'border-[#991B1B] focus-visible:ring-[#991B1B]',
                        )}
                      />
                    </div>
                    {!hasConfirmedOnce && (
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        {[0, 10, 20, 40].map((preset) => (
                          <button
                            key={preset}
                            type="button"
                            onClick={() => handlePoolChange(String(preset))}
                            className={cn(
                              'rounded border px-2 py-0.5 font-mono-code text-xs transition-colors cursor-pointer',
                              poolInput === String(preset)
                                ? 'border-[#B45309] bg-[#FEF3C7] font-semibold text-[#92400E]'
                                : 'border-[#E4DDD0] bg-[#FAF7F2] text-[#4B5952] hover:border-[#CFC5B4]',
                            )}
                          >
                            RM{preset}
                          </button>
                        ))}
                      </div>
                    )}
                    {poolValidation.error ? (
                      <p
                        id="sponsor-pool-help"
                        role="alert"
                        className="mt-1.5 flex items-center gap-1 text-xs font-medium text-[#991B1B]"
                      >
                        <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
                        {poolValidation.error}
                      </p>
                    ) : (
                      <p id="sponsor-pool-help" className="mt-1.5 text-xs text-[#6E7B74]">
                        {hasConfirmedOnce
                          ? `Pool editing is locked after your first confirmation (started at RM${startingPool}). Reset demo to edit.`
                          : 'Simulated matching pool available before confirmation.'}
                      </p>
                    )}
                  </div>
                </div>
              </section>

              {/* Optional Personalized Bill Discovery */}
              <RecommendationPanel
                isOpen={recOpen}
                onToggleOpen={handleToggleRecOpen}
                inputsValid={inputsValid}
                gift={giftValidation.value}
                pool={poolValidation.value}
                requiredCaseId={requiredCaseId}
                onClearRestriction={() => setRequiredCaseId(null)}
                preferences={prefState.preferences}
                onChangePreferences={handleChangePreferences}
                optInHistory={prefState.optInHistory}
                onToggleOptInHistory={handleToggleOptInHistory}
                historyCount={prefState.history.length}
                onClearPreferencesAndHistory={handleClearPreferencesAndHistory}
                recommendations={recommendationResult.items}
                isDeadlineFallback={recommendationResult.isDeadlineFallback}
                onReviewBill={handleReviewRecommendedBill}
                onOpenUrgentExperiment={() =>
                  navigate('how-it-works', null, 'urgent-experiment')
                }
              />

              {/* Open Animal Cases */}
              <section aria-labelledby="cases-heading" className="space-y-4">
                <div className="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
                  <div>
                    <h2
                      id="cases-heading"
                      className="font-display text-xl font-semibold text-[#1A2420] sm:text-2xl"
                    >
                      Eligible fictional animal expenses
                    </h2>
                    <p className="text-sm text-[#4B5952]">
                      Approved bills in stable order. Toggle “Require this bill” on any open case to filter the planner to that bill alone.
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-[#4B5952]">
                    <span>{openCases.length} open for matching</span>
                    {(pendingCount > 0 || excludedCount > 0) && (
                      <button
                        type="button"
                        onClick={() => navigate('shelter')}
                        className="text-[#1B4332] underline cursor-pointer"
                      >
                        ({pendingCount} pending, {excludedCount} excluded in Shelter)
                      </button>
                    )}
                  </div>
                </div>

                {openCases.length === 0 ? (
                  <div className="rounded-lg border border-[#E4DDD0] bg-white p-6 text-center">
                    <CheckCircle2 className="mx-auto h-8 w-8 text-[#1B4332]" />
                    <h3 className="font-display mt-2 text-lg font-semibold text-[#1A2420]">
                      No open bills currently eligible for matching
                    </h3>
                    <p className="mt-1 text-sm text-[#4B5952]">
                      View your generated receipts, approve pending cases in the Shelter sandbox, or reset the demo.
                    </p>
                    <div className="mt-4 flex flex-wrap justify-center gap-2">
                      <Button type="button" variant="outline" onClick={() => navigate('receipts')}>
                        View receipts
                      </Button>
                      <Button type="button" variant="outline" onClick={() => navigate('shelter')}>
                        Open Shelter sandbox
                      </Button>
                      <Button type="button" onClick={handleResetDemo}>
                        <RotateCcw className="h-4 w-4" />
                        Reset demo
                      </Button>
                    </div>
                  </div>
                ) : null}

                <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
                  {plannerVisibleCases.map((animalCase) => (
                    <CaseCard
                      key={animalCase.id}
                      animalCase={animalCase}
                      isSelectedInPlan={selectedIdsSet.has(animalCase.id)}
                      isRequired={requiredCaseId === animalCase.id}
                      disableRequireToggle={
                        requiredCaseId !== null && requiredCaseId !== animalCase.id
                      }
                      onToggleRequire={handleToggleRequire}
                      onOpenInvoice={setInvoiceCase}
                    />
                  ))}
                </div>
              </section>

              {/* Plan Comparison & Breakdown Chart */}
              {plans && inputsValid && (
                <>
                  <PlanComparison
                    optimized={plans.optimized}
                    earliest={plans.earliest}
                    fair={plans.fair}
                    selectedStrategy={selectedStrategy}
                    onSelectStrategy={setSelectedStrategy}
                    eligibleCases={eligibleCases}
                    gift={giftValidation.value as number}
                    pool={poolValidation.value as number}
                    requiredCaseName={requiredCaseName}
                  />

                  <FundingBreakdownChart
                    optimized={plans.optimized}
                    earliest={plans.earliest}
                    fair={plans.fair}
                  />
                </>
              )}

              {/* Simulated Confirmation Bar */}
              {openCases.length > 0 && (
                <section
                  aria-label="Simulated confirmation"
                  className="rounded-lg border border-[#CFC5B4] bg-[#F3EDE2] p-5"
                >
                  <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                    <div>
                      <div className="flex items-center gap-2">
                        <ShieldAlert className="h-4 w-4 text-[#B45309]" />
                        <span className="text-xs font-semibold uppercase tracking-wide text-[#92400E]">
                          Step 1 of 2 • Review before confirming (no money moves)
                        </span>
                      </div>
                      {canConfirm && activePlan ? (
                        <p className="mt-1 text-sm text-[#1A2420]">
                          Selected: <strong>{activePlan.label}</strong> —{' '}
                          <span className="font-mono-code font-semibold text-[#1B4332]">
                            RM{activePlan.quote.donor}
                          </span>{' '}
                          donor +{' '}
                          <span className="font-mono-code font-semibold text-[#B45309]">
                            RM{activePlan.quote.match}
                          </span>{' '}
                          sponsor match ={' '}
                          <span className="font-mono-code font-semibold">
                            RM{activePlan.quote.total}
                          </span>{' '}
                          ({activePlan.cases.map((c) => c.name).join(', ')}).
                        </p>
                      ) : (
                        <p className="mt-1 text-sm text-[#4B5952]">
                          {!inputsValid
                            ? 'Fix the highlighted input values above to preview and confirm a simulated plan.'
                            : 'Adjust your gift ceiling or sponsor balance so at least one eligible bill can be completed.'}
                        </p>
                      )}
                    </div>

                    <Button
                      type="button"
                      size="lg"
                      disabled={!canConfirm}
                      onClick={handleOpenReview}
                      className="shrink-0"
                    >
                      Review simulated gift
                      <ArrowRight className="h-4 w-4" />
                    </Button>
                  </div>
                </section>
              )}
            </motion.div>
          )}
        </main>

        {/* Footer */}
        <footer className="no-print border-t border-[#E4DDD0] bg-[#F3EDE2]/60 px-4 py-5 text-xs text-[#4B5952] sm:px-6">
          <div className="mx-auto flex max-w-5xl flex-col gap-3">
            <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
              <p className="font-medium text-[#1A2420]">
                PawBridge • Simulation only
              </p>
              <p>
                Simulation only. No real money is transferred. Planner data stays in your browser. Shared challenges use temporary server-side storage. All cases and balances are fictional.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-[#E4DDD0] pt-3">
              <a
                href="https://www.kaggle.com/code/munaafnadeem/pawbridge-intelligent-rescue-fund-allocation"
                target="_blank"
                rel="noopener noreferrer"
                className="font-medium text-[#1B4332] underline hover:text-[#143326]"
              >
                View Kaggle Notebook
              </a>
              <a
                href="https://github.com/MunaafN/PawBridge-app"
                target="_blank"
                rel="noopener noreferrer"
                className="font-medium text-[#1B4332] underline hover:text-[#143326]"
              >
                View Source Code
              </a>
              <a
                href="https://www.kaggle.com/competitions/petfinder-ai-fur-good/overview"
                target="_blank"
                rel="noopener noreferrer"
                className="font-medium text-[#1B4332] underline hover:text-[#143326]"
              >
                Competition Overview
              </a>
            </div>
          </div>
        </footer>

        {/* Mock Invoice Dialog */}
        <InvoiceDialog
          animalCase={invoiceCase}
          open={Boolean(invoiceCase)}
          onOpenChange={(open) => {
            if (!open) setInvoiceCase(null)
          }}
        />

        {/* Step 2: Review & Confirm Simulation Dialog */}
        <Dialog
          open={Boolean(reviewSnapshot)}
          onOpenChange={(open) => {
            if (!open) {
              setReviewSnapshot(null)
              setReviewError(null)
            }
          }}
        >
          <DialogContent>
            <DialogHeader>
              <Badge variant="amber" className="w-fit">
                Step 2 of 2 • Simulation • no money moves
              </Badge>
              <DialogTitle className="pt-1">
                Review &amp; confirm simulated allocation
              </DialogTitle>
              <DialogDescription>
                No card details are requested and no real money is transferred. Confirming checks for cross-tab updates, recomputes from current local state, deducts only the sponsor match, closes selected bills, and saves a receipt in localStorage.
              </DialogDescription>
            </DialogHeader>

            {reviewSnapshot && (
              <div className="mt-4 space-y-3 rounded-md border border-[#E4DDD0] bg-white p-4 text-sm">
                <div className="flex justify-between text-xs text-[#4B5952]">
                  <span>Selected strategy</span>
                  <span className="font-semibold text-[#1A2420]">
                    {reviewSnapshot.plan.label}
                  </span>
                </div>

                <ul className="space-y-1.5 border-t border-[#E4DDD0] pt-3">
                  {reviewSnapshot.plan.cases.map((c) => (
                    <li key={c.id} className="flex justify-between">
                      <span>
                        {c.name} ({c.invoiceId})
                      </span>
                      <span className="font-mono-code tabular-nums font-medium">
                        RM{c.remainingRM}
                      </span>
                    </li>
                  ))}
                </ul>

                <div className="space-y-1 border-t border-[#E4DDD0] pt-3 text-xs">
                  <div className="flex justify-between">
                    <span className="text-[#4B5952]">Donor share (simulated)</span>
                    <span className="font-mono-code tabular-nums font-semibold text-[#1B4332]">
                      RM{reviewSnapshot.plan.quote.donor}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#4B5952]">Sponsor match deducted from pool</span>
                    <span className="font-mono-code tabular-nums font-semibold text-[#B45309]">
                      RM{reviewSnapshot.plan.quote.match}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#4B5952]">Unused gift ceiling</span>
                    <span className="font-mono-code tabular-nums font-medium text-[#4B5952]">
                      RM{reviewSnapshot.plan.quote.unused}
                    </span>
                  </div>
                </div>
              </div>
            )}

            {reviewError && (
              <div
                role="alert"
                className="mt-3 flex items-start gap-2 rounded-md border border-[#991B1B]/30 bg-[#FEF2F2] p-3 text-xs font-medium text-[#991B1B]"
              >
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{reviewError}</span>
              </div>
            )}

            <div className="mt-5 flex flex-wrap justify-end gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  setReviewSnapshot(null)
                  setReviewError(null)
                }}
              >
                Cancel
              </Button>
              <Button
                type="button"
                disabled={Boolean(reviewError) || isCommitting}
                onClick={handleConfirmSimulation}
              >
                <CheckCircle2 className="h-4 w-4" />
                {isCommitting ? 'Confirming...' : 'Confirm simulation'}
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>
    </MotionConfig>
  )
}

export default App
