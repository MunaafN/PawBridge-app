import { useCallback, useEffect, useRef, useState } from 'react'
import {
  AlertTriangle,
  ArrowLeft,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  Download,
  FileText,
  Printer,
  RefreshCw,
  RotateCcw,
  Share2,
  ShieldAlert,
  Users,
} from 'lucide-react'
import {
  challengeCard,
  confirmPledge,
  createRoom,
  prepare,
  preview,
  readRoom,
  summary,
  type Prepared,
  type Receipt,
} from '@/challenge/client.mjs'
import {
  create,
  type Cap,
  type Hours,
  type Policy,
  type Quote,
  type State,
  type Track,
} from '@/challenge/engine.mjs'
import {
  clearUnresolvedPledge,
  downloadChallengePng,
  getTierThresholdMessage,
  isValidChallengeId,
  loadUnresolvedPledge,
  saveUnresolvedPledge,
} from '@/lib/challengeHelpers'
import { checkReport } from '@/review/report.mjs'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { cn } from '@/lib/utils'

interface CommunityChallengesProps {
  challengeId: string | null
  onNavigateChallenge: (id: string | null) => void
  onBackToPlanner: () => void
}

type ChallengeMode = 'shared' | 'practice'

function formatPolicyLabel(policy: Policy): string {
  return policy === 'flat' ? 'Flat 1:1' : 'Tiered'
}

function formatTrackLabel(track: Track): string {
  return track === 'care' ? 'Care Circle' : 'Meal Circle'
}

function formatLocalDeadline(endsMs: number): string {
  return new Date(endsMs).toLocaleString('en-MY', {
    dateStyle: 'medium',
    timeStyle: 'short',
  })
}

function formatHttpError(err: unknown): string {
  const status = (err as { status?: number })?.status
  const msg = err instanceof Error ? err.message : 'Unable to reach shared service.'
  if (status === 429) return 'Rate limit reached. Please wait one minute before trying again.'
  if (status === 404) return 'Missing or expired challenge link.'
  if (status === 409) return 'Challenge updated or closed. Room refreshed — please review again.'
  if (status === 503 || msg.includes('Shared mode is not configured')) {
    return 'Shared mode is unavailable (Vite-only dev server does not run the Vercel API, or Upstash Redis is not configured). Use Practice on this device for local testing.'
  }
  return msg
}

export function CommunityChallenges({
  challengeId,
  onNavigateChallenge,
  onBackToPlanner,
}: CommunityChallengesProps) {
  const [mode, setMode] = useState<ChallengeMode>('shared')

  // Create form state (shared + practice)
  const [track, setTrack] = useState<Track>('care')
  const [cap, setCap] = useState<Cap>(100)
  const [hours, setHours] = useState<Hours>(168)
  const [policy, setPolicy] = useState<Policy>('flat')
  const [creating, setCreating] = useState(false)
  const [createError, setCreateError] = useState<string | null>(null)

  // Shared room state
  const [roomState, setRoomState] = useState<State | null>(null)
  const [roomLoading, setRoomLoading] = useState(false)
  const [roomError, setRoomError] = useState<string | null>(null)
  const [nowMs, setNowMs] = useState(() => Date.now())
  const [reportTimestamp, setReportTimestamp] = useState('')
  const [unresolved, setUnresolved] = useState<Prepared | null>(() =>
    challengeId ? loadUnresolvedPledge(challengeId) : null,
  )
  const [sharedAmountInput, setSharedAmountInput] = useState('25')
  const [sharedReview, setSharedReview] = useState<Prepared | null>(null)
  const [sharedSubmitting, setSharedSubmitting] = useState(false)
  const [sharedReceipt, setSharedReceipt] = useState<{
    receipt: Receipt
    replayed?: boolean
  } | null>(null)
  const [sharedActionError, setSharedActionError] = useState<string | null>(null)

  // Share & report UI state
  const [copiedLink, setCopiedLink] = useState(false)
  const [pngMessage, setPngMessage] = useState<string | null>(null)
  const [reportOpen, setReportOpen] = useState(false)

  // Practice in-memory state (never persisted, resets on reload)
  const [practiceState, setPracticeState] = useState<State | null>(null)
  const [practiceAmountInput, setPracticeAmountInput] = useState('25')
  const [practiceReview, setPracticeReview] = useState<Quote | null>(null)
  const [practiceReceipt, setPracticeReceipt] = useState<{
    number: number
    gift: number
    match: number
    unused: number
    total: number
  } | null>(null)
  const [practiceError, setPracticeError] = useState<string | null>(null)

  const activeIdRef = useRef<string | null>(challengeId)
  useEffect(() => {
    activeIdRef.current = challengeId
  }, [challengeId])

  const loadSharedRoom = useCallback(async (id: string) => {
    if (!isValidChallengeId(id)) {
      setRoomState(null)
      setRoomError('Invalid challenge link format.')
      return
    }
    setRoomLoading(true)
    setRoomError(null)
    try {
      const res = await readRoom(id)
      if (activeIdRef.current !== id) return
      setNowMs(Date.now())
      setRoomState((prev) => {
        if (prev && res.state.version < prev.version) return prev
        if (prev && res.state.version !== prev.version) {
          setSharedReview(null)
        }
        return res.state
      })
    } catch (err) {
      if (activeIdRef.current !== id) return
      setRoomError(formatHttpError(err))
    } finally {
      if (activeIdRef.current === id) {
        setRoomLoading(false)
      }
    }
  }, [])

  // Load room on direct entry or ID change (async callback only, no synchronous setState in effect)
  useEffect(() => {
    if (!challengeId) return
    if (!isValidChallengeId(challengeId)) return
    let cancelled = false
    readRoom(challengeId)
      .then((res) => {
        if (cancelled || activeIdRef.current !== challengeId) return
        setNowMs(Date.now())
        setRoomError(null)
        setRoomState((prev) => {
          if (prev && res.state.version < prev.version) return prev
          if (prev && res.state.version !== prev.version) {
            setSharedReview(null)
          }
          return res.state
        })
      })
      .catch((err) => {
        if (cancelled || activeIdRef.current !== challengeId) return
        setRoomError(formatHttpError(err))
      })
    return () => {
      cancelled = true
    }
  }, [challengeId])

  // Refresh on window focus (no polling)
  useEffect(() => {
    if (!challengeId || !isValidChallengeId(challengeId)) return
    const onFocus = () => {
      void loadSharedRoom(challengeId)
    }
    window.addEventListener('focus', onFocus)
    return () => window.removeEventListener('focus', onFocus)
  }, [challengeId, loadSharedRoom])

  const handleCreateShared = async (e: React.FormEvent) => {
    e.preventDefault()
    if (creating) return
    setCreating(true)
    setCreateError(null)
    try {
      const res = await createRoom(track, cap, hours, policy)
      setRoomState(res.state)
      onNavigateChallenge(res.id)
    } catch (err) {
      setCreateError(formatHttpError(err))
    } finally {
      setCreating(false)
    }
  }

  const handleStartPractice = (e: React.FormEvent) => {
    e.preventDefault()
    const fresh = create(track, cap, hours, Date.now(), policy)
    setPracticeState(fresh)
    setPracticeReview(null)
    setPracticeReceipt(null)
    setPracticeError(null)
  }

  const validateAmount = (raw: string): { value: number | null; error: string | null } => {
    const trimmed = raw.trim()
    if (!trimmed || !/^\d+$/.test(trimmed)) {
      return { value: null, error: 'Enter whole RM from 1 to 100.' }
    }
    const n = Number(trimmed)
    if (!Number.isInteger(n) || n < 1 || n > 100) {
      return { value: null, error: 'Enter whole RM from 1 to 100.' }
    }
    return { value: n, error: null }
  }

  // Shared pledge review & confirm
  const handlePrepareShared = () => {
    if (!challengeId || !roomState || unresolved) return
    setSharedActionError(null)
    const parsed = validateAmount(sharedAmountInput)
    if (parsed.error || parsed.value === null) {
      setSharedActionError(parsed.error)
      return
    }
    try {
      const prepared = prepare(challengeId, roomState, parsed.value)
      setSharedReview(prepared)
      setSharedReceipt(null)
    } catch (err) {
      setSharedActionError(err instanceof Error ? err.message : 'Unable to prepare pledge.')
    }
  }

  const submitPreparedPledge = async (prepared: Prepared) => {
    if (!challengeId || sharedSubmitting) return
    setSharedSubmitting(true)
    setSharedActionError(null)
    saveUnresolvedPledge(challengeId, prepared)
    setUnresolved(prepared)

    try {
      const res = await confirmPledge(prepared)
      if (activeIdRef.current !== challengeId) return
      clearUnresolvedPledge(challengeId)
      setUnresolved(null)
      setSharedReview(null)
      setRoomState((prev) =>
        prev && res.state.version < prev.version ? prev : res.state,
      )
      setSharedReceipt({ receipt: res.receipt, replayed: res.replayed })
    } catch (err) {
      if (activeIdRef.current !== challengeId) return
      const status = (err as { status?: number })?.status
      if (status === 409) {
        clearUnresolvedPledge(challengeId)
        setUnresolved(null)
        setSharedReview(null)
        setSharedActionError(
          'Challenge was updated or closed by another visitor. Room refreshed — please review again.',
        )
        await loadSharedRoom(challengeId)
      } else if (status === 400 || status === 404) {
        clearUnresolvedPledge(challengeId)
        setUnresolved(null)
        setSharedReview(null)
        setSharedActionError(formatHttpError(err))
      } else {
        // Timeout, network error, 503, or 429: keep the SAME prepared object including nonce
        setSharedActionError(
          `${formatHttpError(err)} Your pending pledge request has been saved locally so you can safely retry without duplicating it.`,
        )
      }
    } finally {
      if (activeIdRef.current === challengeId) {
        setSharedSubmitting(false)
      }
    }
  }

  const handleCopyShareLink = async () => {
    if (!challengeId) return
    const url = `${window.location.origin}/#/challenge/${challengeId}`
    try {
      await navigator.clipboard.writeText(url)
      setCopiedLink(true)
      setTimeout(() => setCopiedLink(false), 2500)
    } catch {
      setCopiedLink(false)
    }
  }

  const handleNativeShare = async () => {
    if (!challengeId || !roomState || typeof navigator.share !== 'function') return
    try {
      await navigator.share({
        title: `PawBridge • ${formatTrackLabel(roomState.track)}`,
        text: challengeCard(challengeId, roomState),
        url: `${window.location.origin}/#/challenge/${challengeId}`,
      })
    } catch {
      // User cancelled native share
    }
  }

  const handleDownloadPng = () => {
    if (!challengeId || !roomState) return
    const ok = downloadChallengePng(challengeId, roomState)
    setPngMessage(
      ok
        ? 'Downloaded shareable campaign card PNG.'
        : 'Unable to generate PNG in this browser.',
    )
  }

  // Practice pledge review & confirm (strictly in-memory)
  const handlePreparePractice = () => {
    if (!practiceState) return
    setPracticeError(null)
    const parsed = validateAmount(practiceAmountInput)
    if (parsed.error || parsed.value === null) {
      setPracticeError(parsed.error)
      return
    }
    try {
      const q = preview(practiceState, parsed.value)
      setPracticeReview(q)
      setPracticeReceipt(null)
    } catch (err) {
      setPracticeError(err instanceof Error ? err.message : 'Unable to preview pledge.')
    }
  }

  const handleConfirmPractice = () => {
    if (!practiceState || !practiceReview) return
    const next = practiceReview.next
    setPracticeState(next)
    setPracticeReceipt({
      number: next.version,
      gift: practiceReview.gift,
      match: practiceReview.match,
      unused: practiceReview.unused,
      total: practiceReview.total,
    })
    setPracticeReview(null)
  }

  // Render active Shared Room if challengeId is present in route
  if (challengeId) {
    const shareUrl = `${window.location.origin}/#/challenge/${challengeId}`
    let sum: ReturnType<typeof summary> | null = null
    let reportConsistent = false
    if (
      roomState &&
      ['flat', 'tier'].includes(roomState.policy) &&
      ['care', 'food'].includes(roomState.track) &&
      [50, 75, 100].includes(roomState.cap) &&
      Number.isSafeInteger(roomState.donor) &&
      roomState.donor >= 0 &&
      roomState.donor <= 200 - roomState.cap &&
      Number.isSafeInteger(roomState.version) &&
      roomState.version >= 0 &&
      Number.isSafeInteger(roomState.ends) &&
      roomState.ends > 0
    ) {
      try {
        const computed = summary(roomState)
        if (checkReport(roomState, computed)) {
          sum = computed
          reportConsistent = true
        }
      } catch {
        sum = null
        reportConsistent = false
      }
    }
    const hasInconsistentReport = Boolean(roomState && !reportConsistent)
    const isExpired = roomState ? nowMs >= roomState.ends : false
    const isGoalReached = sum ? sum.total >= 200 : false
    const isClosed = Boolean(isExpired || isGoalReached)
    const completeBills = sum ? sum.bills.filter((b) => b.funded === b.goal).length : 0
    const tierHint =
      roomState && sum && roomState.policy === 'tier'
        ? getTierThresholdMessage(roomState.donor, roomState.cap, sum.remaining)
        : null

    return (
      <section aria-labelledby="challenge-room-heading" className="mx-auto max-w-4xl space-y-6">
        <div className="no-print flex flex-wrap items-center justify-between gap-3">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => onNavigateChallenge(null)}
          >
            <ArrowLeft className="h-4 w-4" />
            All Community Challenges
          </Button>

          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="amber">Simulation only • No money moves.</Badge>
            <Button
              type="button"
              variant="secondary"
              size="sm"
              disabled={roomLoading}
              onClick={() => void loadSharedRoom(challengeId)}
            >
              <RefreshCw className={cn('h-3.5 w-3.5', roomLoading && 'animate-spin')} />
              Refresh
            </Button>
          </div>
        </div>

        {roomError && (
          <div
            role="alert"
            className="flex items-start gap-3 rounded-lg border border-[#991B1B]/30 bg-[#FEF2F2] p-4 text-sm text-[#991B1B]"
          >
            <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0" />
            <div className="space-y-2">
              <p className="font-semibold">{roomError}</p>
              <p className="text-xs text-[#4B5952]">
                Other PawBridge features (Donor Planner, Fair Funding, Recommendations, and Practice mode) continue to work offline.
              </p>
            </div>
          </div>
        )}

        {roomLoading && !roomState && (
          <div className="rounded-lg border border-[#E4DDD0] bg-white p-8 text-center text-sm text-[#4B5952]">
            Loading shared challenge room...
          </div>
        )}

        {hasInconsistentReport && (
          <div
            role="alert"
            className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-[#991B1B]/30 bg-[#FEF2F2] p-4 text-sm text-[#991B1B]"
          >
            <div className="flex items-start gap-2.5">
              <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0" />
              <div>
                <p className="font-semibold">
                  Shared room totals could not be reconciled.
                </p>
                <p className="text-xs text-[#4B5952]">
                  Inaccurate totals, new pledge confirmations, and report exports are paused. Any pending pledge request in this tab has been preserved. Refresh to reload server state.
                </p>
              </div>
            </div>
            <Button
              type="button"
              size="sm"
              variant="outline"
              disabled={roomLoading}
              onClick={() => void loadSharedRoom(challengeId)}
            >
              <RefreshCw className={cn('h-3.5 w-3.5', roomLoading && 'animate-spin')} />
              Refresh room
            </Button>
          </div>
        )}

        {roomState && sum && reportConsistent && (
          <>
            {/* Key Goal & Status Card (shown before background material) */}
            <div className="rounded-lg border border-[#E4DDD0] bg-white p-5 space-y-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant="default">Shared Challenge</Badge>
                    <Badge variant="outline">{formatPolicyLabel(roomState.policy)}</Badge>
                    <Badge variant={isClosed ? 'neutral' : 'amber'}>
                      <Clock className="h-3 w-3" />
                      {isGoalReached
                        ? 'Goal Reached (RM200)'
                        : isExpired
                          ? 'Closed by Deadline'
                          : `Ends ${formatLocalDeadline(roomState.ends)}`}
                    </Badge>
                  </div>
                  <h2
                    id="challenge-room-heading"
                    className="font-display mt-2 text-2xl font-semibold text-[#1A2420]"
                  >
                    {formatTrackLabel(roomState.track)}
                  </h2>
                  <p className="text-xs text-[#4B5952]">
                    Anyone with this link can make simulated pledges (no ownership verification). Pledge count ({roomState.version}) is not a unique visitor count.
                  </p>
                </div>

                <div className="text-left sm:text-right">
                  <p className="text-xs text-[#4B5952]">Combined progress</p>
                  <p className="font-mono-code tabular-nums text-2xl font-semibold text-[#1B4332]">
                    RM{sum.total} / RM200
                  </p>
                  <p className="text-xs text-[#4B5952]">
                    RM{Math.max(0, 200 - sum.total)} remaining to goal
                  </p>
                </div>
              </div>

              {/* Accessible Progress Bar */}
              <div>
                <div
                  role="progressbar"
                  aria-label="Combined challenge funding progress"
                  aria-valuemin={0}
                  aria-valuemax={200}
                  aria-valuenow={sum.total}
                  className="h-3 w-full overflow-hidden rounded-full bg-[#E4DDD0]"
                >
                  <div
                    className="h-full bg-[#1B4332] transition-all"
                    style={{ width: `${Math.min(100, (sum.total / 200) * 100)}%` }}
                  />
                </div>
              </div>

              <dl className="grid grid-cols-2 gap-3 rounded-md border border-[#E4DDD0] bg-[#FAF7F2] p-3.5 text-xs sm:grid-cols-4">
                <div>
                  <dt className="text-[#4B5952]">Donors pledged</dt>
                  <dd className="font-mono-code tabular-nums mt-0.5 text-base font-semibold text-[#1A2420]">
                    RM{roomState.donor}
                  </dd>
                </div>
                <div>
                  <dt className="text-[#4B5952]">Sponsor matched</dt>
                  <dd className="font-mono-code tabular-nums mt-0.5 text-base font-semibold text-[#B45309]">
                    RM{sum.sponsor}
                  </dd>
                </div>
                <div>
                  <dt className="text-[#4B5952]">Remaining sponsor funds</dt>
                  <dd className="font-mono-code tabular-nums mt-0.5 text-base font-semibold text-[#1B4332]">
                    RM{sum.remaining}
                  </dd>
                </div>
                <div>
                  <dt className="text-[#4B5952]">Confirmed pledges</dt>
                  <dd className="font-mono-code tabular-nums mt-0.5 text-base font-semibold text-[#1A2420]">
                    {roomState.version}
                  </dd>
                </div>
              </dl>

              <p className="text-xs font-medium text-[#1B4332]">
                Totals reconcile. Simulated pledges only.
              </p>

              {/* Three Sequential Bills */}
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs text-[#4B5952]">
                  <span className="font-semibold uppercase tracking-wide">
                    Three fictional bills (filled in order)
                  </span>
                  <span>{completeBills} of 3 complete</span>
                </div>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                  {sum.bills.map((bill) => {
                    const statusLabel =
                      bill.funded === bill.goal
                        ? 'Complete'
                        : bill.funded > 0
                          ? 'Partial'
                          : 'Open'
                    const badgeVariant =
                      bill.funded === bill.goal
                        ? 'default'
                        : bill.funded > 0
                          ? 'amber'
                          : 'neutral'
                    return (
                      <div
                        key={bill.label}
                        className="rounded-md border border-[#E4DDD0] bg-[#FAF7F2] p-3"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <Badge variant={badgeVariant}>{statusLabel}</Badge>
                          <span className="font-mono-code tabular-nums text-xs font-semibold text-[#1A2420]">
                            RM{bill.funded} / RM{bill.goal}
                          </span>
                        </div>
                        <p className="mt-1.5 text-sm font-medium text-[#1A2420]">
                          {bill.label}
                        </p>
                      </div>
                    )
                  })}
                </div>
              </div>
            </div>

            {/* Unresolved Request Recovery Banner */}
            {unresolved && (
              <div
                role="alert"
                className="rounded-lg border border-[#F59E0B]/50 bg-[#FEF3C7]/70 p-4 space-y-3"
              >
                <div className="flex items-start gap-2.5">
                  <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-[#B45309]" />
                  <div className="text-xs text-[#1A2420] space-y-1">
                    <p className="font-semibold text-[#92400E]">
                      Pending pledge request awaiting confirmation (RM{unresolved.body.amount})
                    </p>
                    <p className="text-[#4B5952]">
                      Retry using the same saved request ID to avoid duplicate pledges, or discard it to start a fresh review.
                    </p>
                  </div>
                </div>
                <div className="flex flex-wrap gap-2">
                  <Button
                    type="button"
                    size="sm"
                    disabled={sharedSubmitting}
                    onClick={() => void submitPreparedPledge(unresolved)}
                  >
                    {sharedSubmitting ? 'Retrying...' : 'Retry pending pledge'}
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    disabled={sharedSubmitting}
                    onClick={() => {
                      clearUnresolvedPledge(challengeId)
                      setUnresolved(null)
                    }}
                  >
                    Discard pending request
                  </Button>
                </div>
              </div>
            )}

            {/* Pledge Controls */}
            {!isClosed ? (
              <div className="no-print rounded-lg border border-[#E4DDD0] bg-white p-5 space-y-4">
                <div>
                  <h3 className="font-display text-lg font-semibold text-[#1A2420]">
                    Make a simulated pledge
                  </h3>
                  <p className="mt-1 text-xs text-[#4B5952]">
                    {roomState.policy === 'flat'
                      ? `Flat 1:1 matching until the RM${roomState.cap} sponsor cap.`
                      : 'Tiered matching: RM1 per RM2 of the first RM40 cumulatively, then 1:1 for the next RM40, then 2:1 up to the cap.'}
                  </p>
                  {tierHint && (
                    <p className="mt-1 text-xs font-medium text-[#1B4332]">{tierHint}</p>
                  )}
                </div>

                <div className="flex flex-wrap items-end gap-3">
                  <div className="w-full sm:w-48">
                    <label
                      htmlFor="shared-pledge-input"
                      className="block text-xs font-medium text-[#1A2420]"
                    >
                      Simulated pledge (RM1–100)
                    </label>
                    <div className="relative mt-1">
                      <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 font-mono-code text-xs font-medium text-[#4B5952]">
                        RM
                      </span>
                      <Input
                        id="shared-pledge-input"
                        type="number"
                        inputMode="numeric"
                        min={1}
                        max={100}
                        step={1}
                        disabled={Boolean(unresolved) || sharedSubmitting}
                        value={sharedAmountInput}
                        onChange={(e) => {
                          setSharedAmountInput(e.target.value)
                          setSharedReview(null)
                          setSharedActionError(null)
                        }}
                        className="pl-10 font-mono-code tabular-nums"
                      />
                    </div>
                  </div>

                  <Button
                    type="button"
                    disabled={Boolean(unresolved) || sharedSubmitting}
                    onClick={handlePrepareShared}
                  >
                    Review pledge
                  </Button>
                </div>

                {sharedActionError && (
                  <p
                    role="alert"
                    className="flex items-center gap-1.5 text-xs font-medium text-[#991B1B]"
                  >
                    <AlertTriangle className="h-4 w-4 shrink-0" />
                    {sharedActionError}
                  </p>
                )}

                {sharedReview && (
                  <div className="rounded-md border border-[#1B4332]/30 bg-[#FAF7F2] p-4 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold uppercase tracking-wide text-[#1B4332]">
                        Review simulated pledge • Simulation only • No money moves.
                      </span>
                    </div>
                    <dl className="grid grid-cols-2 gap-3 text-xs sm:grid-cols-4">
                      <div>
                        <dt className="text-[#4B5952]">Donor gift used</dt>
                        <dd className="font-mono-code text-sm font-semibold text-[#1B4332]">
                          RM{sharedReview.quote.gift}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-[#4B5952]">Sponsor match</dt>
                        <dd className="font-mono-code text-sm font-semibold text-[#B45309]">
                          RM{sharedReview.quote.match}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-[#4B5952]">Unused</dt>
                        <dd className="font-mono-code text-sm font-semibold text-[#4B5952]">
                          RM{sharedReview.quote.unused}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-[#4B5952]">New combined total</dt>
                        <dd className="font-mono-code text-sm font-semibold text-[#1A2420]">
                          RM{sharedReview.quote.total} / RM200
                        </dd>
                      </div>
                    </dl>

                    <div className="text-xs text-[#4B5952]">
                      <span className="font-medium text-[#1A2420]">Bill updates: </span>
                      {summary(sharedReview.quote.next)
                        .bills.map((b) => `${b.label} (RM${b.funded}/${b.goal})`)
                        .join(' • ')}
                    </div>

                    <div className="flex flex-wrap gap-2">
                      <Button
                        type="button"
                        disabled={sharedSubmitting}
                        onClick={() => void submitPreparedPledge(sharedReview)}
                      >
                        <CheckCircle2 className="h-4 w-4" />
                        {sharedSubmitting ? 'Confirming...' : 'Confirm simulated pledge'}
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        disabled={sharedSubmitting}
                        onClick={() => setSharedReview(null)}
                      >
                        Cancel
                      </Button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="rounded-lg border border-[#E4DDD0] bg-[#F3EDE2] p-4 text-sm text-[#1A2420]">
                <p className="font-semibold">
                  {isGoalReached
                    ? 'Goal reached (RM200) — new pledges are closed.'
                    : 'Challenge deadline reached — new pledges are closed.'}
                </p>
                <p className="mt-1 text-xs text-[#4B5952]">
                  The aggregate impact report remains viewable below during the retention window.
                </p>
              </div>
            )}

            {/* Shared Receipt */}
            {sharedReceipt && (
              <div
                role="status"
                className="rounded-lg border border-[#1B4332]/30 bg-[#E8F0EB]/60 p-4 space-y-2"
              >
                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant="amber">Simulation only • No money moves.</Badge>
                  <Badge variant="default">
                    Pledge Receipt #{sharedReceipt.receipt.number}
                    {sharedReceipt.replayed ? ' (Replayed)' : ''}
                  </Badge>
                </div>
                <p className="text-sm text-[#1A2420]">
                  Confirmed{' '}
                  <strong className="font-mono-code">RM{sharedReceipt.receipt.gift}</strong> donor +{' '}
                  <strong className="font-mono-code">RM{sharedReceipt.receipt.match}</strong> sponsor match
                  {sharedReceipt.receipt.unused > 0
                    ? ` (RM${sharedReceipt.receipt.unused} unused)`
                    : ''}
                  . Combined challenge total is now{' '}
                  <strong className="font-mono-code">RM{sharedReceipt.receipt.total}</strong>.
                </p>
              </div>
            )}

            {/* Invite & Aggregate Report */}
            <div className="no-print rounded-lg border border-[#E4DDD0] bg-white p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="font-display text-lg font-semibold text-[#1A2420]">
                    Invite others &amp; impact report
                  </h3>
                  <p className="text-xs text-[#4B5952]">
                    Shareable challenge card and print-friendly aggregate summary (no names, tokens, or nonces).
                  </p>
                </div>
              </div>

              <div className="flex flex-col gap-2 sm:flex-row">
                <Input
                  readOnly
                  aria-label="Shareable challenge link"
                  value={shareUrl}
                  onFocus={(e) => e.currentTarget.select()}
                  className="font-mono-code text-xs"
                />
                <div className="flex flex-wrap gap-2">
                  <Button type="button" variant="outline" size="sm" onClick={handleCopyShareLink}>
                    {copiedLink ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                    {copiedLink ? 'Copied' : 'Copy link'}
                  </Button>
                  {typeof navigator !== 'undefined' && typeof navigator.share === 'function' && (
                    <Button type="button" variant="outline" size="sm" onClick={handleNativeShare}>
                      <Share2 className="h-3.5 w-3.5" />
                      Share
                    </Button>
                  )}
                  <Button type="button" variant="outline" size="sm" onClick={handleDownloadPng}>
                    <Download className="h-3.5 w-3.5" />
                    Download PNG card
                  </Button>
                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    onClick={() => {
                      if (!reportOpen) {
                        setReportTimestamp(
                          new Date().toLocaleString('en-MY', {
                            dateStyle: 'medium',
                            timeStyle: 'short',
                          }),
                        )
                      }
                      setReportOpen((o) => !o)
                    }}
                  >
                    <FileText className="h-3.5 w-3.5" />
                    {reportOpen ? 'Hide report' : 'Aggregate report'}
                  </Button>
                </div>
              </div>

              {pngMessage && <p className="text-xs text-[#1B4332]">{pngMessage}</p>}

              <pre className="overflow-x-auto rounded-md border border-[#E4DDD0] bg-[#FAF7F2] p-3 font-mono-code text-xs text-[#1A2420]">
                {challengeCard(challengeId, roomState)}
              </pre>
            </div>

            {reportOpen && (
              <article className="rounded-lg border border-[#CFC5B4] bg-white p-5 space-y-4">
                <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#E4DDD0] pb-3">
                  <div>
                    <Badge variant="amber">Simulation only • No money moves.</Badge>
                    <h3 className="font-display mt-2 text-xl font-semibold text-[#1A2420]">
                      Aggregate Challenge Report — {formatTrackLabel(roomState.track)}
                    </h3>
                    <p className="text-xs text-[#4B5952]">
                      Generated {reportTimestamp} • Policy: {formatPolicyLabel(roomState.policy)} (Cap RM{roomState.cap}) • Status: {isGoalReached ? 'Goal Reached' : isExpired ? 'Expired' : 'Active'}
                    </p>
                  </div>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="no-print"
                    onClick={() => window.print()}
                  >
                    <Printer className="h-4 w-4" />
                    Print report
                  </Button>
                </div>

                <dl className="grid grid-cols-2 gap-3 text-xs sm:grid-cols-4">
                  <div>
                    <dt className="text-[#4B5952]">Donor pledged</dt>
                    <dd className="font-mono-code text-base font-semibold text-[#1A2420]">
                      RM{roomState.donor}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[#4B5952]">Sponsor matched</dt>
                    <dd className="font-mono-code text-base font-semibold text-[#B45309]">
                      RM{sum.sponsor}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[#4B5952]">Combined total</dt>
                    <dd className="font-mono-code text-base font-semibold text-[#1B4332]">
                      RM{sum.total} / RM200
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[#4B5952]">Remaining sponsor pool</dt>
                    <dd className="font-mono-code text-base font-semibold text-[#1A2420]">
                      RM{sum.remaining}
                    </dd>
                  </div>
                </dl>

                <ul className="divide-y divide-[#E4DDD0] rounded-md border border-[#E4DDD0] bg-[#FAF7F2] text-xs">
                  {sum.bills.map((b) => (
                    <li key={b.label} className="flex justify-between px-3 py-2">
                      <span className="font-medium text-[#1A2420]">{b.label}</span>
                      <span className="font-mono-code tabular-nums">
                        RM{b.funded} / RM{b.goal}
                      </span>
                    </li>
                  ))}
                </ul>

                <p className="text-xs text-[#4B5952]">
                  Totals reconcile. Simulated pledges only. Total confirmed pledges: {roomState.version} (pledge count is not a unique visitor count). No donor names, tokens, or nonces are stored in this aggregate report.
                </p>
              </article>
            )}
          </>
        )}
      </section>
    )
  }

  // Landing view (#/challenge): Create Shared Challenge OR Practice on this device
  const practiceSummary = practiceState ? summary(practiceState) : null

  return (
    <section aria-labelledby="challenges-heading" className="mx-auto max-w-4xl space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#E4DDD0] pb-5">
        <div>
          <Badge variant="amber" className="mb-2">
            Simulation only • No money moves.
          </Badge>
          <h2
            id="challenges-heading"
            className="font-display text-2xl font-semibold text-[#1A2420] sm:text-3xl"
          >
            Community Sponsor Challenges
          </h2>
          <p className="mt-1.5 max-w-2xl text-sm text-[#4B5952]">
            Create a group challenge with an independent RM200 goal and its own sponsor matching pool, separate from your personal Donor Planner balance and receipts.
          </p>
        </div>

        <Button type="button" variant="outline" size="sm" onClick={onBackToPlanner}>
          <ArrowLeft className="h-4 w-4" />
          Back to Planner
        </Button>
      </div>

      {/* Explicit Mode Switch: Shared Challenge vs Practice on this device */}
      <div className="flex flex-wrap gap-2" role="tablist" aria-label="Challenge mode">
        <button
          type="button"
          role="tab"
          aria-selected={mode === 'shared'}
          onClick={() => setMode('shared')}
          className={cn(
            'inline-flex items-center gap-2 rounded-md border px-4 py-2 text-sm font-medium transition-colors cursor-pointer',
            mode === 'shared'
              ? 'border-[#1B4332] bg-[#1B4332] text-white'
              : 'border-[#E4DDD0] bg-white text-[#4B5952] hover:bg-[#F3EDE2]',
          )}
        >
          <Users className="h-4 w-4" />
          Shared challenge
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={mode === 'practice'}
          onClick={() => setMode('practice')}
          className={cn(
            'inline-flex items-center gap-2 rounded-md border px-4 py-2 text-sm font-medium transition-colors cursor-pointer',
            mode === 'practice'
              ? 'border-[#1B4332] bg-[#1B4332] text-white'
              : 'border-[#E4DDD0] bg-white text-[#4B5952] hover:bg-[#F3EDE2]',
          )}
        >
          <RotateCcw className="h-4 w-4" />
          Practice on this device
        </button>
      </div>

      {/* Shared Configuration Form */}
      {(mode === 'shared' || !practiceState) && (
        <form
          onSubmit={mode === 'shared' ? handleCreateShared : handleStartPractice}
          className="rounded-lg border border-[#E4DDD0] bg-white p-5 space-y-5"
        >
          <div>
            <h3 className="font-display text-lg font-semibold text-[#1A2420]">
              {mode === 'shared'
                ? 'Create a shared challenge room'
                : 'Start an in-memory practice challenge'}
            </h3>
            <p className="mt-1 text-xs text-[#4B5952]">
              {mode === 'shared'
                ? 'Anyone with the link can make simulated pledges. No ownership verification. Requires Vercel API + Upstash Redis.'
                : 'Practice runs in memory on this device only and resets on reload. No share link is generated.'}
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <label htmlFor="ch-track" className="block text-xs font-medium text-[#1A2420]">
                Circle track
              </label>
              <select
                id="ch-track"
                value={track}
                onChange={(e) => setTrack(e.target.value as Track)}
                className="mt-1 flex h-10 w-full rounded-md border border-[#CFC5B4] bg-white px-3 text-sm text-[#1A2420] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B4332]"
              >
                <option value="care">Care Circle (RM40 / RM60 / RM100)</option>
                <option value="food">Meal Circle (RM30 / RM50 / RM120)</option>
              </select>
            </div>

            <div>
              <label htmlFor="ch-cap" className="block text-xs font-medium text-[#1A2420]">
                Sponsor cap
              </label>
              <select
                id="ch-cap"
                value={cap}
                onChange={(e) => setCap(Number(e.target.value) as Cap)}
                className="mt-1 flex h-10 w-full rounded-md border border-[#CFC5B4] bg-white px-3 text-sm text-[#1A2420] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B4332]"
              >
                <option value={50}>RM50 cap</option>
                <option value={75}>RM75 cap</option>
                <option value={100}>RM100 cap</option>
              </select>
            </div>

            <div>
              <label htmlFor="ch-hours" className="block text-xs font-medium text-[#1A2420]">
                Duration
              </label>
              <select
                id="ch-hours"
                value={hours}
                onChange={(e) => setHours(Number(e.target.value) as Hours)}
                className="mt-1 flex h-10 w-full rounded-md border border-[#CFC5B4] bg-white px-3 text-sm text-[#1A2420] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B4332]"
              >
                <option value={24}>24 hours</option>
                <option value={72}>72 hours (3 days)</option>
                <option value={168}>168 hours (7 days)</option>
              </select>
            </div>

            <div>
              <label htmlFor="ch-policy" className="block text-xs font-medium text-[#1A2420]">
                Matching policy
              </label>
              <select
                id="ch-policy"
                value={policy}
                onChange={(e) => setPolicy(e.target.value as Policy)}
                className="mt-1 flex h-10 w-full rounded-md border border-[#CFC5B4] bg-white px-3 text-sm text-[#1A2420] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B4332]"
              >
                <option value="flat">Flat (1:1 until cap)</option>
                <option value="tier">Tiered (1:2 → 1:1 → 2:1)</option>
              </select>
            </div>
          </div>

          {mode === 'shared' && createError && (
            <div
              role="alert"
              className="flex items-start gap-2 rounded-md border border-[#991B1B]/30 bg-[#FEF2F2] p-3 text-xs font-medium text-[#991B1B]"
            >
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{createError}</span>
            </div>
          )}

          <Button type="submit" disabled={mode === 'shared' && creating}>
            {mode === 'shared'
              ? creating
                ? 'Creating shared challenge...'
                : 'Create shared challenge'
              : 'Start practice challenge'}
          </Button>
        </form>
      )}

      {/* Practice In-Memory Active Workspace */}
      {mode === 'practice' && practiceState && practiceSummary && (
        <div className="rounded-lg border border-[#E4DDD0] bg-white p-5 space-y-5">
          <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#E4DDD0] pb-4">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant="neutral">Practice on this device (resets on reload)</Badge>
                <Badge variant="outline">{formatPolicyLabel(practiceState.policy)}</Badge>
              </div>
              <h3 className="font-display mt-2 text-xl font-semibold text-[#1A2420]">
                {formatTrackLabel(practiceState.track)}
              </h3>
              <p className="text-xs text-[#4B5952]">
                In-memory only — no share link is created and no API calls are made.
              </p>
            </div>

            <div className="flex items-center gap-3">
              <div className="text-right">
                <p className="text-xs text-[#4B5952]">Combined progress</p>
                <p className="font-mono-code text-xl font-semibold text-[#1B4332]">
                  RM{practiceSummary.total} / RM200
                </p>
              </div>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => {
                  setPracticeState(null)
                  setPracticeReview(null)
                  setPracticeReceipt(null)
                }}
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Reset practice
              </Button>
            </div>
          </div>

          <div
            role="progressbar"
            aria-label="Practice challenge progress"
            aria-valuemin={0}
            aria-valuemax={200}
            aria-valuenow={practiceSummary.total}
            className="h-3 w-full overflow-hidden rounded-full bg-[#E4DDD0]"
          >
            <div
              className="h-full bg-[#1B4332] transition-all"
              style={{ width: `${Math.min(100, (practiceSummary.total / 200) * 100)}%` }}
            />
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            {practiceSummary.bills.map((b) => (
              <div key={b.label} className="rounded-md border border-[#E4DDD0] bg-[#FAF7F2] p-3">
                <div className="flex justify-between text-xs">
                  <Badge variant={b.funded === b.goal ? 'default' : b.funded > 0 ? 'amber' : 'neutral'}>
                    {b.funded === b.goal ? 'Complete' : b.funded > 0 ? 'Partial' : 'Open'}
                  </Badge>
                  <span className="font-mono-code font-semibold">
                    RM{b.funded} / RM{b.goal}
                  </span>
                </div>
                <p className="mt-1.5 text-sm font-medium text-[#1A2420]">{b.label}</p>
              </div>
            ))}
          </div>

          {practiceSummary.total < 200 ? (
            <div className="space-y-3 border-t border-[#E4DDD0] pt-4">
              <div className="flex flex-wrap items-end gap-3">
                <div className="w-full sm:w-48">
                  <label
                    htmlFor="practice-pledge-input"
                    className="block text-xs font-medium text-[#1A2420]"
                  >
                    Practice pledge (RM1–100)
                  </label>
                  <Input
                    id="practice-pledge-input"
                    type="number"
                    min={1}
                    max={100}
                    step={1}
                    value={practiceAmountInput}
                    onChange={(e) => {
                      setPracticeAmountInput(e.target.value)
                      setPracticeReview(null)
                      setPracticeError(null)
                    }}
                    className="mt-1 font-mono-code tabular-nums"
                  />
                </div>
                <Button type="button" onClick={handlePreparePractice}>
                  Review practice pledge
                </Button>
              </div>

              {practiceError && (
                <p role="alert" className="text-xs font-medium text-[#991B1B]">
                  {practiceError}
                </p>
              )}

              {practiceReview && (
                <div className="rounded-md border border-[#1B4332]/30 bg-[#FAF7F2] p-4 space-y-2 text-xs">
                  <p className="font-semibold text-[#1B4332]">
                    Simulation only • No money moves. — Gift RM{practiceReview.gift} + Match RM
                    {practiceReview.match} (Unused RM{practiceReview.unused}) → Total RM
                    {practiceReview.total}
                  </p>
                  <div className="flex gap-2">
                    <Button type="button" size="sm" onClick={handleConfirmPractice}>
                      Confirm practice pledge
                    </Button>
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      onClick={() => setPracticeReview(null)}
                    >
                      Cancel
                    </Button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <p className="text-sm font-semibold text-[#1B4332]">
              Practice goal reached (RM200). Reset practice to try another configuration.
            </p>
          )}

          {practiceReceipt && (
            <div role="status" className="rounded-md border border-[#1B4332]/25 bg-[#E8F0EB]/60 p-3 text-xs">
              <strong>Simulation only • No money moves.</strong> Practice Pledge #{practiceReceipt.number}: RM
              {practiceReceipt.gift} donor + RM{practiceReceipt.match} match (RM{practiceReceipt.unused} unused) → RM
              {practiceReceipt.total} total.
            </div>
          )}
        </div>
      )}
    </section>
  )
}
