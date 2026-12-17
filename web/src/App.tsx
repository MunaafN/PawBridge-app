import { useEffect, useMemo, useRef, useState } from 'react'
import { SponsorDashboard, HowItWorksSection } from '@/components/DeferredViews'
import {
  AlertTriangle,
  CheckCircle2,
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
import { AppFooter } from '@/components/AppFooter'
import {
  AppHeader,
  MobileBottomNav,
  SimulationDisclosureBar,
  type AppRouteTab,
} from '@/components/AppHeader'
import { CommunityChallenges } from '@/components/CommunityChallenges'
import { HeroSection } from '@/components/HeroSection'
import { HowItWorksStrip } from '@/components/HowItWorksStrip'
import { InvoiceDialog } from '@/components/InvoiceDialog'
import { SuccessAnimation } from '@/components/PawBridgeBrand'
import { PetDetailsDrawer } from '@/components/PetDetailsDrawer'
import { PetGallery } from '@/components/PetGallery'
import { PlannerWorkspace } from '@/components/PlannerWorkspace'
import { ReceiptView, type SimulationReceipt } from '@/components/ReceiptView'
import {
  buildLocalInvoiceHistory,
  toReviewRow,
} from '@/lib/invoiceReviewHelpers'
import { ShelterDashboard } from '@/components/ShelterDashboard'
import { screenInvoice } from '@/review/screen.mjs'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'

type RouteTab = AppRouteTab

interface ReviewSnapshot {
  previousSelection?: string | null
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
  if (hash === 'planner') return { route: 'planner', challengeId: null, sectionId }
  if (hash === 'how-it-works') return { route: 'how-it-works', challengeId: null, sectionId }
  return { route: 'explore', challengeId: null, sectionId }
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
  const [selectedGalleryPet, setSelectedGalleryPet] = useState<AnimalCase | null>(null)
  const [completedReceipt, setCompletedReceipt] = useState<SimulationReceipt | null>(null)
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
    if (!nextSectionId) document.documentElement.scrollTop = 0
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
  const pendingCount = useMemo(
    () => cases.filter((c) => c.status === 'pending').length,
    [cases],
  )

  const eligibleCases = useMemo(() => {
    if (!requiredCaseId) return openCases
    return openCases.filter((c) => c.id === requiredCaseId)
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

  const cancelReview = () => {
    if (reviewSnapshot?.previousSelection !== undefined && !reviewError && reviewSnapshot.revision === revision) {
      setRequiredCaseId(reviewSnapshot.previousSelection)
    }
    setReviewSnapshot(null)
    setReviewError(null)
  }

  const handleReviewRecommendedBill = (animalCase: AnimalCase, fromGallery = false) => {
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
      previousSelection: fromGallery ? requiredCaseId : undefined,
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
        setCompletedReceipt(newReceipt)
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

  const showReset =
    hasConfirmedOnce ||
    cases.length !== 3 ||
    giftInput !== '20' ||
    poolInput !== '20' ||
    requiredCaseId !== null

  const emptyPlan: ComputedPlan = {
    strategy: 'optimized',
    label: 'PawBridge Optimized',
    cases: [],
    totalPoints: 0,
    quote: {
      ids: [],
      total: 0,
      donor: 0,
      match: 0,
      unused: giftValidation.value ?? 0,
    },
  }

  return (
    <>
      <div className="pb-mobile-safe-bottom flex min-h-screen flex-col overflow-x-hidden bg-[#FCFAF5] text-[#192E26]">
        <a
          href="#main-content"
          onClick={(e) => {
            e.preventDefault()
            document.getElementById('main-content')?.focus()
          }}
          className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-50 focus:rounded-xl focus:bg-[#174C3C] focus:px-3.5 py-2 text-xs font-semibold text-white"
        >
          Skip to main content
        </a>

        <SimulationDisclosureBar />

        <AppHeader
          route={route}
          receiptsCount={receipts.length}
          pendingCount={pendingCount}
          showReset={showReset}
          onNavigate={(target) => navigate(target)}
          onResetDemo={handleResetDemo}
        />

        <main id="main-content" tabIndex={-1} className="pb-container flex-1 py-8 sm:py-10">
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
                <AlertTriangle className="h-4 w-4 shrink-0 text-[#964509]" />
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
                <AlertTriangle className="h-4 w-4 shrink-0 text-[#964509]" />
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
                <AlertTriangle className="h-4 w-4 shrink-0 text-[#964509]" />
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

          {route === 'how-it-works' && <HowItWorksSection target={targetSection} />}

          {route === 'explore' && (
            <div className="pb-enter space-y-12 sm:space-y-16">
              <HeroSection
                gift={giftValidation.value}
                pool={poolValidation.value}
                openCount={openCases.length}
                onPlanGift={() => navigate('planner')}
                onMeetPets={() => {
                  const el = document.getElementById('meet-the-pets')
                  el?.scrollIntoView?.({ behavior: 'smooth', block: 'start' })
                }}
              />

              <PetGallery
                cases={openCases}
                ceiling={giftValidation.value}
                pool={poolValidation.value}
                onSelectPet={setSelectedGalleryPet}
                onOpenPlanner={() => navigate('planner')}
                onOpenReceipts={() => navigate('receipts')}
                onOpenShelter={() => navigate('shelter')}
              />

              <HowItWorksStrip
                onOpenPlanner={() => navigate('planner')}
                onOpenMethodology={() => navigate('how-it-works')}
                onOpenChallenges={() => navigate('challenge')}
              />
            </div>
          )}

          {route === 'planner' && (
            <PlannerWorkspace
              giftInput={giftInput}
              poolInput={poolInput}
              giftError={giftValidation.error}
              poolError={poolValidation.error}
              giftValue={giftValidation.value}
              poolValue={poolValidation.value}
              inputsValid={inputsValid}
              hasConfirmedOnce={hasConfirmedOnce}
              openCases={openCases}
              eligibleCases={eligibleCases}
              requiredCaseId={requiredCaseId}
              requiredCase={openCases.find((c) => c.id === requiredCaseId) ?? null}
              optimizedPlan={plans?.optimized ?? emptyPlan}
              earliestPlan={plans?.earliest ?? { ...emptyPlan, strategy: 'earliest', label: 'Earliest Deadline' }}
              fairPlan={plans?.fair ?? { ...emptyPlan, strategy: 'fair', label: 'Fair Funding' }}
              activePlan={activePlan ?? emptyPlan}
              selectedStrategy={selectedStrategy}
              showReset={showReset}
              recOpen={recOpen}
              preferences={prefState.preferences}
              optInHistory={prefState.optInHistory}
              historyCount={prefState.history.length}
              recommendations={recommendationResult.items}
              isDeadlineFallback={recommendationResult.isDeadlineFallback}
              onGiftChange={setGiftInput}
              onPoolChange={handlePoolChange}
              onSelectStrategy={setSelectedStrategy}
              onToggleRequire={handleToggleRequire}
              onOpenInvoice={setInvoiceCase}
              onReviewGift={handleOpenReview}
              onResetDemo={handleResetDemo}
              onToggleRecOpen={handleToggleRecOpen}
              onChangePreferences={handleChangePreferences}
              onToggleOptInHistory={handleToggleOptInHistory}
              onClearPreferencesAndHistory={handleClearPreferencesAndHistory}
              onReviewRecommendedBill={(pet) => handleReviewRecommendedBill(pet, false)}
              onOpenUrgentExperiment={() => navigate('how-it-works', null, 'urgent-experiment')}
              onOpenMethodology={() => navigate('how-it-works')}
            />
          )}
        </main>

        <AppFooter onNavigate={(target) => navigate(target)} />

        <MobileBottomNav
          route={route}
          receiptsCount={receipts.length}
          pendingCount={pendingCount}
          onNavigate={(target) => navigate(target)}
        />

        <PetDetailsDrawer
          pet={selectedGalleryPet}
          gift={giftInput}
          ceiling={giftValidation.value}
          pool={poolValidation.value}
          onClose={() => setSelectedGalleryPet(null)}
          onGift={setGiftInput}
          onReview={(pet) => {
            setSelectedGalleryPet(null)
            handleReviewRecommendedBill(pet, true)
          }}
        />

        {/* Simulation Complete Modal */}
        <Dialog
          open={Boolean(completedReceipt)}
          onOpenChange={(open) => {
            if (!open) setCompletedReceipt(null)
          }}
        >
          <DialogContent className="rounded-3xl bg-[#FCFAF5]">
            <DialogHeader className="text-center sm:text-center">
              <div className="mb-2">
                <SuccessAnimation />
              </div>
              <DialogTitle className="font-display text-2xl font-bold text-[#192E26]">
                Simulation complete
              </DialogTitle>
              <DialogDescription className="text-sm text-[#52635C]">
                Your allocation has been recorded in this browser.
              </DialogDescription>
            </DialogHeader>

            {completedReceipt && (
              <div className="mt-3 rounded-2xl border border-[#E4E8E3] bg-white p-4 text-sm space-y-2">
                <div className="flex justify-between text-xs text-[#52635C]">
                  <span>Receipt</span>
                  <span className="font-mono-code font-semibold text-[#192E26]">
                    {completedReceipt.receiptId}
                  </span>
                </div>
                <div className="flex justify-between text-xs text-[#52635C]">
                  <span>Bills completed</span>
                  <span className="font-semibold text-[#192E26]">
                    {completedReceipt.items.map((i) => i.name).join(', ')}
                  </span>
                </div>
                <div className="flex justify-between border-t border-[#E4E8E3] pt-2 text-sm font-bold text-[#174C3C]">
                  <span>Total simulated funding</span>
                  <span className="tabular-nums">RM{completedReceipt.totalFunded}</span>
                </div>
              </div>
            )}

            <div className="mt-4 flex flex-wrap justify-center gap-2.5">
              <Button
                type="button"
                onClick={() => {
                  setCompletedReceipt(null)
                  navigate('receipts')
                }}
                className="rounded-xl bg-[#174C3C] text-white hover:bg-[#10382D]"
              >
                View receipt
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  setCompletedReceipt(null)
                  navigate('planner')
                }}
                className="rounded-xl border-[#CBD4CE] bg-white"
              >
                Return to planner
              </Button>
            </div>
          </DialogContent>
        </Dialog>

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
            if (!open) cancelReview()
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
                    <span className="font-mono-code tabular-nums font-semibold text-[#964509]">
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
                onClick={cancelReview}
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
    </>
  )
}

export default App
