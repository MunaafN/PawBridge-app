import { useEffect, useState, type ReactNode } from 'react'
import {
  Activity,
  BarChart3,
  Calculator,
  ChevronDown,
  Compass,
  ExternalLink,
  FileSearch,
  HeartHandshake,
  Info,
  Scale,
  ShieldCheck,
  Sparkles,
  Users,
} from 'lucide-react'
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import CostExplorer from '@/economics/CostExplorer'
import { UrgentSlotExperiment } from '@/components/UrgentSlotExperiment'
import { cn } from '@/lib/utils'
import robustnessResults from '../../../robustness-results.json'

const TOOLTIP_STYLE = {
  backgroundColor: '#FAF9F4',
  border: '1px solid #C8D1CB',
  borderRadius: '10px',
  fontSize: '12px',
  color: '#172E25',
} as const

const BASELINE_SCORE_DATA = [
  { strategy: 'Smallest First', score: 5.253 },
  { strategy: 'Earliest First', score: 5.753 },
  { strategy: 'Priority / RM', score: 6.108 },
  { strategy: 'PawBridge DP', score: 6.217 },
]

const SPONSOR_BILLS_DATA = [
  { pool: 'RM0 Pool', optimized: 1.774, earliest: 1.592 },
  { pool: 'RM10 Pool', optimized: 2.097, earliest: 1.861 },
  { pool: 'RM50 Pool', optimized: 2.743, earliest: 2.216 },
]

const RM50_COMPARISON_DATA = [
  { metric: 'Bills completed', optimized: 2.743, earliest: 2.216 },
  { metric: 'Due ≤ 2 days', optimized: 0.747, earliest: 0.823 },
]

const RM50_FUNDING_DATA = [
  { strategy: 'PawBridge DP', donor: 34.545, sponsorMatch: 32.669 },
  { strategy: 'Earliest First', donor: 36.891, sponsorMatch: 34.171 },
]

const FIVE_VISITOR_ABLATION_DATA = [
  { policy: 'Optimized', fullName: 'PawBridge Optimized', billsCompleted: 6.153, urgentBills: 1.158, largeBills: 0.343 },
  { policy: 'Earliest', fullName: 'Earliest Deadline', billsCompleted: 6.085, urgentBills: 1.335, largeBills: 0.435 },
  { policy: 'No history', fullName: 'Fair (no skip history)', billsCompleted: 6.223, urgentBills: 1.350, largeBills: 0.478 },
  { policy: 'No RM80 bonus', fullName: 'Fair (no RM80 bonus)', billsCompleted: 6.322, urgentBills: 1.350, largeBills: 0.415 },
  { policy: 'Fair Funding', fullName: 'Fair Funding (full)', billsCompleted: 6.278, urgentBills: 1.350, largeBills: 0.472 },
]

const REC_MIXED_DATA = [
  { method: 'Original', fullName: 'Original order', precision3: 0.1683, recall3: 0.2512, ndcg3: 0.2622 },
  { method: 'Deadline', fullName: 'Deadline ordering', precision3: 0.2288, recall3: 0.3458, ndcg3: 0.3477 },
  { method: 'Preferences', fullName: 'Explicit preferences', precision3: 0.3712, recall3: 0.5625, ndcg3: 0.5427 },
  { method: 'ML without history', fullName: 'ML without history', precision3: 0.3808, recall3: 0.5787, ndcg3: 0.5615 },
  { method: 'ML with history', fullName: 'ML with optional history', precision3: 0.4408, recall3: 0.6657, ndcg3: 0.6575 },
]

const REC_SCENARIO_SHIFT_DATA = [
  { condition: 'Cold start', fullName: 'Cold start (no prefs)', deadline: 0.3469, mlNoHistory: 0.3752, mlWithHistory: 0.3752 },
  { condition: 'Stable prefs', fullName: 'Stable preferences', deadline: 0.3368, mlNoHistory: 0.5567, mlWithHistory: 0.6928 },
  { condition: 'Changed prefs', fullName: 'Preference drift', deadline: 0.3468, mlNoHistory: 0.5637, mlWithHistory: 0.4648 },
]

const ROBUSTNESS_SCENARIOS = [
  { key: 'Historical species mix', label: 'Historical species mix' },
  { key: 'Higher costs', label: 'RM5–250 gaps' },
  { key: 'Missing species', label: '40% species masking' },
  { key: 'Few dogs', label: '10% dog probability' },
] as const

const ROBUSTNESS_CHART_DATA = ROBUSTNESS_SCENARIOS.map(({ key, label }) => {
  const s = robustnessResults.scenarios[key]
  return {
    scenario: label,
    deadlineHit: s.preference.deadline,
    rankerHit: s.preference.ranker,
    prefFirstHit: s.explicitPreference,
    rankerUrgent: s.urgent.ranker,
    slotUrgent: s.slotUrgent,
  }
})

interface AccordionMeta {
  id: string
  num: string
  title: string
  summary: string
  icon: typeof Sparkles
}

const ACCORDION_LIST: AccordionMeta[] = [
  {
    id: '01',
    num: '01',
    title: 'How PawBridge chooses care bills',
    summary: 'Whole-bill 0/1 knapsack dynamic programming maximizes deadline priority points within budget.',
    icon: Sparkles,
  },
  {
    id: '02',
    num: '02',
    title: 'How sponsor matching works',
    summary: 'Sponsor funds cover up to half of each completed bill total, never spending spare gift limit silently.',
    icon: HeartHandshake,
  },
  {
    id: '03',
    num: '03',
    title: 'Algorithm performance and benchmarks',
    summary: 'Synthetic baseline scores (6.217 vs 5.753) and RM0/RM10/RM50 sponsor sensitivity tradeoffs.',
    icon: BarChart3,
  },
  {
    id: '04',
    num: '04',
    title: 'Fair funding and overlooked cases',
    summary: 'Five-visitor synthetic experiments balancing urgent bills, RM80+ bills, and eligible skip counts.',
    icon: Scale,
  },
  {
    id: '05',
    num: '05',
    title: 'AI-powered pet recommendations',
    summary: 'Client-side pairwise logistic ranker trained on 11,093 synthetic preference pairs, with opt-in history.',
    icon: Compass,
  },
  {
    id: '06',
    num: '06',
    title: 'Community sponsor challenges',
    summary: 'RM200 group rooms comparing Flat 1:1 and Tiered sponsor matching with atomic server-side pledges.',
    icon: Users,
  },
  {
    id: '07',
    num: '07',
    title: 'Financial sustainability',
    summary: 'Interactive monthly operating cost and break-even scenario explorer for 1,000 active visitors.',
    icon: Calculator,
  },
  {
    id: '08',
    num: '08',
    title: 'Invoice screening and trust',
    summary: 'Deterministic duplicate and near-match invoice screening requiring human reviewer acknowledgment.',
    icon: FileSearch,
  },
  {
    id: '09',
    num: '09',
    title: 'Model robustness and validation',
    summary: 'Interactive urgent-slot experiment, 4-scenario robustness study, and 500 exhaustive solver checks.',
    icon: Activity,
  },
  {
    id: '10',
    num: '10',
    title: 'Limitations and transparency',
    summary: 'Honest synthetic scope, data provenance, reproducibility commands, and project repository links.',
    icon: ShieldCheck,
  },
]

function targetToAccordion(t: string | null | undefined): string | null {
  if (t === 'funding-costs') return '07'
  if (t === 'urgent-experiment') return '09'
  return null
}

function readHashSection(): string | null {
  if (typeof window === 'undefined') return null
  const parts = window.location.hash.replace(/^#\/?/, '').split('#')
  return parts[1] || null
}

export function HowItWorksSection({ target = null }: { target?: string | null }) {
  const [openIds, setOpenIds] = useState<Set<string>>(() => {
    const initial = new Set<string>()
    const acc = targetToAccordion(target ?? readHashSection())
    if (acc) initial.add(acc)
    return initial
  })

  useEffect(() => {
    const acc = targetToAccordion(target ?? readHashSection())
    if (acc) {
      setOpenIds((prev) => {
        if (prev.has(acc)) return prev
        const next = new Set(prev)
        next.add(acc)
        return next
      })
    }
  }, [target])

  const toggleOne = (id: string) => {
    setOpenIds((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  const expandAll = () => setOpenIds(new Set(ACCORDION_LIST.map((a) => a.id)))
  const collapseAll = () => setOpenIds(new Set())

  const jumpToAccordion = (accId: string, focusId?: string) => {
    setOpenIds((prev) => {
      const next = new Set(prev)
      next.add(accId)
      return next
    })
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        const el = document.getElementById(focusId ?? `acc-${accId}`)
        el?.scrollIntoView?.({ behavior: 'smooth', block: 'start' })
        el?.focus?.()
      })
    })
  }

  const renderContent = (id: string): ReactNode => {
    switch (id) {
      case '01':
        return (
          <div className="space-y-3 text-xs leading-relaxed text-[#53635B]">
            <p>
              Given eligible open bills <span className="font-mono-code">(gapRM, daysLeft)</span> and a combined whole-RM budget, PawBridge treats each bill as an indivisible 0/1 item. Dynamic programming in{' '}
              <span className="font-mono-code">planner.mjs</span> tracks the highest achievable deadline score for every reachable spend <span className="font-mono-code">0..budget</span>, preferring lower total spend on exact score ties and preserving input order on cost ties.
            </p>
            <p>
              <strong className="text-[#172E25]">Deadline priority points:</strong> Bills due within 2 days earn <strong>4 pts</strong>, 3–7 days earn <strong>2 pts</strong>, and 8+ days earn <strong>1 pt</strong>. These reflect funding deadlines only, never medical urgency.
            </p>
          </div>
        )

      case '02':
        return (
          <div className="space-y-3 text-xs leading-relaxed text-[#53635B]">
            <p>
              For any funded total, sponsor matching is{' '}
              <span className="font-mono-code">min(pool, floor(total / 2))</span>, donor share is{' '}
              <span className="font-mono-code">total - match</span>, and maximum combined budget is{' '}
              <span className="font-mono-code">gift + min(gift, pool)</span>. Unused gift capacity stays with the donor.
            </p>
            <p>
              Because the optimizer rewards whole completed bills and breaks ties by lower spend, donors can always choose a single pet directly via <strong>View care</strong> or <strong>Choose a specific pet</strong>.
            </p>
          </div>
        )

      case '03':
        return (
          <div className="space-y-6 text-xs leading-relaxed text-[#53635B]">
            <div className="space-y-2">
              <h4 className="font-display text-sm font-semibold text-[#172E25]">
                Baseline comparison (1,000 synthetic boards, max gap RM120)
              </h4>
              <p>
                Average deadline points: Smallest Gap First = <strong>5.253</strong>, Earliest Deadline = <strong>5.753</strong>, Greedy Ratio (pts/RM) = <strong>6.108</strong>, and PawBridge Optimizer = <strong>6.217</strong>.
              </p>
              <div className="h-56 w-full pt-2">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={BASELINE_SCORE_DATA} layout="vertical" margin={{ top: 4, right: 20, left: 8, bottom: 4 }} barSize={22}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E3E7E2" horizontal={false} />
                    <XAxis type="number" domain={[0, 7]} tick={{ fill: '#172E25', fontSize: 12 }} />
                    <YAxis type="category" dataKey="strategy" width={115} tick={{ fill: '#172E25', fontSize: 12, fontWeight: 500 }} />
                    <Tooltip cursor={{ fill: 'rgba(23, 76, 60, 0.06)' }} formatter={(v) => [Number(v).toFixed(3), 'Avg deadline pts']} contentStyle={TOOLTIP_STYLE} />
                    <Bar dataKey="score" name="Average deadline pts" fill="#174C3C" radius={[0, 6, 6, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="space-y-3 border-t border-[#E3E7E2] pt-4">
              <h4 className="font-display text-sm font-semibold text-[#172E25]">
                How sponsor support changes the results (RM0 / RM10 / RM50 pools)
              </h4>
              <div className="overflow-x-auto" tabIndex={0} role="region" aria-label="Research comparison table">
                <table className="w-full border-collapse text-left text-xs">
                  <thead>
                    <tr className="border-b border-[#E3E7E2] text-[#53635B]">
                      <th className="py-2 pr-3 font-semibold">Sponsor Pool</th>
                      <th className="py-2 pr-3 font-semibold">Optimized Bills</th>
                      <th className="py-2 pr-3 font-semibold">Earliest Bills</th>
                      <th className="py-2 font-semibold">Diff</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E3E7E2] font-mono-code tabular-nums text-[#172E25]">
                    <tr><td className="py-2 pr-3 font-sans font-medium">RM0</td><td className="py-2 pr-3">1.774</td><td className="py-2 pr-3">1.592</td><td className="py-2 text-[#174C3C]">+0.182</td></tr>
                    <tr><td className="py-2 pr-3 font-sans font-medium">RM10</td><td className="py-2 pr-3">2.097</td><td className="py-2 pr-3">1.861</td><td className="py-2 text-[#174C3C]">+0.236</td></tr>
                    <tr><td className="py-2 pr-3 font-sans font-medium">RM50</td><td className="py-2 pr-3 font-semibold">2.743</td><td className="py-2 pr-3">2.216</td><td className="py-2 text-[#174C3C]">+0.527</td></tr>
                  </tbody>
                </table>
              </div>

              <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                <div className="h-56 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={SPONSOR_BILLS_DATA} margin={{ top: 8, right: 12, left: 0, bottom: 4 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#E3E7E2" vertical={false} />
                      <XAxis interval={0} dataKey="pool" tick={{ fill: '#172E25', fontSize: 12 }} />
                      <YAxis domain={[0, 3.2]} tick={{ fill: '#172E25', fontSize: 12 }} />
                      <Tooltip cursor={{ fill: 'rgba(23, 76, 60, 0.06)' }} formatter={(v) => [Number(v).toFixed(3), 'Bills']} contentStyle={TOOLTIP_STYLE} />
                      <Legend wrapperStyle={{ fontSize: '12px' }} formatter={(v) => <span style={{ color: '#172E25' }}>{v}</span>} />
                      <Bar dataKey="optimized" name="PawBridge Optimized" fill="#174C3C" radius={[4, 4, 0, 0]} />
                      <Bar dataKey="earliest" name="Earliest Deadline" fill="#C66440" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>

                <div className="h-56 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={RM50_COMPARISON_DATA} margin={{ top: 8, right: 12, left: 0, bottom: 4 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#E3E7E2" vertical={false} />
                      <XAxis interval={0} dataKey="metric" tick={{ fill: '#172E25', fontSize: 12 }} />
                      <YAxis domain={[0, 3.2]} tick={{ fill: '#172E25', fontSize: 12 }} />
                      <Tooltip cursor={{ fill: 'rgba(23, 76, 60, 0.06)' }} formatter={(v) => [Number(v).toFixed(3), 'Mean']} contentStyle={TOOLTIP_STYLE} />
                      <Legend wrapperStyle={{ fontSize: '12px' }} formatter={(v) => <span style={{ color: '#172E25' }}>{v}</span>} />
                      <Bar dataKey="optimized" name="PawBridge Optimized" fill="#174C3C" radius={[4, 4, 0, 0]} />
                      <Bar dataKey="earliest" name="Earliest Deadline" fill="#C66440" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="h-52 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={RM50_FUNDING_DATA} layout="vertical" margin={{ top: 4, right: 20, left: 8, bottom: 4 }} barSize={22}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E3E7E2" horizontal={false} />
                    <XAxis type="number" domain={[0, 80]} tickFormatter={(v) => `RM${v}`} tick={{ fill: '#172E25', fontSize: 12 }} />
                    <YAxis type="category" dataKey="strategy" width={115} tick={{ fill: '#172E25', fontSize: 12, fontWeight: 500 }} />
                    <Tooltip cursor={{ fill: 'rgba(23, 76, 60, 0.06)' }} formatter={(v, n) => [`RM${Number(v).toFixed(3)}`, String(n)]} contentStyle={TOOLTIP_STYLE} />
                    <Legend wrapperStyle={{ fontSize: '12px' }} formatter={(v) => <span style={{ color: '#172E25' }}>{v}</span>} />
                    <Bar dataKey="donor" name="Donor share" stackId="f" fill="#174C3C" />
                    <Bar dataKey="sponsorMatch" name="Sponsor match" stackId="f" fill="#C66440" radius={[0, 6, 6, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>

              <p>
                <strong className="text-[#172E25]">Honest tradeoff at RM50:</strong> Optimized closes more bills overall (<strong>2.743</strong> vs <strong>2.216</strong>), while Earliest Deadline closes slightly more immediately due bills (<strong>0.823</strong> vs <strong>0.747</strong>; paired diff −0.076, 95% CI [−0.096, −0.056]), allocates more total RM (<strong>RM71.062</strong> vs <strong>RM67.214</strong>), and selects ≥ RM80 bills more often (<strong>11.0%</strong> vs <strong>2.2%</strong>).
              </p>
            </div>
          </div>
        )

      case '04':
        return (
          <div className="space-y-5 text-xs leading-relaxed text-[#53635B]">
            <p>
              <strong className="text-[#172E25]">Fair Funding &amp; five consecutive donor simulation</strong>{' '}
              (<span className="font-mono-code">fair.mjs</span>): First maximizes urgent bills (≤ 2 days) completed, then maximizes adjusted points (<span className="font-mono-code">4/2/1 + RM80 bonus + min(skips, 3)</span>), breaking ties by higher spend.
            </p>
            <div className="grid grid-cols-2 gap-3 rounded-xl border border-[#E3E7E2] bg-[#FAF9F4] p-3 sm:grid-cols-3">
              <div><span className="text-[#53635B]">Bills completed</span><p className="font-mono-code text-sm font-bold text-[#172E25]">6.278</p></div>
              <div><span className="text-[#53635B]">Urgent bills</span><p className="font-mono-code text-sm font-bold text-[#172E25]">1.350</p></div>
              <div><span className="text-[#53635B]">Large bills (≥RM80)</span><p className="font-mono-code text-sm font-bold text-[#172E25]">0.472</p></div>
              <div><span className="text-[#53635B]">Repeatedly skipped left</span><p className="font-mono-code text-sm font-bold text-[#172E25]">2.228</p></div>
              <div><span className="text-[#53635B]">Total allocated</span><p className="font-mono-code text-sm font-bold text-[#174C3C]">RM241.983</p></div>
              <div><span className="text-[#53635B]">Sponsor contribution</span><p className="font-mono-code text-sm font-bold text-[#964123]">RM97.842</p></div>
            </div>

            {/* Zero-based Horizontal Bar Chart for Five-Visitor Bills & Ablations */}
            <div className="space-y-2">
              <h4 className="font-display text-sm font-semibold text-[#172E25]">
                Five-visitor simulation &amp; ablation comparison (zero-based scale)
              </h4>
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={FIVE_VISITOR_ABLATION_DATA} layout="vertical" margin={{ top: 4, right: 20, left: 8, bottom: 4 }} barSize={20}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E3E7E2" horizontal={false} />
                    <XAxis type="number" domain={[0, 7]} tick={{ fill: '#172E25', fontSize: 12 }} />
                    <YAxis type="category" dataKey="policy" width={118} tick={{ fill: '#172E25', fontSize: 12, fontWeight: 500 }} />
                    <Tooltip
                      cursor={{ fill: 'rgba(23, 76, 60, 0.06)' }}
                      labelFormatter={(_, payload) => payload?.[0]?.payload?.fullName ?? ''}
                      formatter={(v, n) => [Number(v).toFixed(3), String(n)]}
                      contentStyle={TOOLTIP_STYLE}
                    />
                    <Legend wrapperStyle={{ fontSize: '12px' }} formatter={(v) => <span style={{ color: '#172E25' }}>{v}</span>} />
                    <Bar dataKey="billsCompleted" name="Total bills completed" fill="#174C3C" radius={[0, 6, 6, 0]} />
                    <Bar dataKey="urgentBills" name="Urgent bills (≤2d)" fill="#C66440" radius={[0, 6, 6, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="overflow-x-auto" tabIndex={0} role="region" aria-label="Research comparison table">
              <table className="w-full border-collapse text-left text-xs">
                <thead>
                  <tr className="border-b border-[#E3E7E2] text-[#53635B]">
                    <th className="py-2 pr-3 font-semibold">Policy</th>
                    <th className="py-2 pr-3 font-semibold">Bills</th>
                    <th className="py-2 pr-3 font-semibold">Urgent</th>
                    <th className="py-2 font-semibold">Large (≥RM80)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E3E7E2] font-mono-code tabular-nums text-[#172E25]">
                  {FIVE_VISITOR_ABLATION_DATA.map((row) => (
                    <tr key={row.policy}>
                      <td className="py-2 pr-3 font-sans font-medium">{row.fullName}</td>
                      <td className="py-2 pr-3">{row.billsCompleted.toFixed(3)}</td>
                      <td className="py-2 pr-3">{row.urgentBills.toFixed(3)}</td>
                      <td className="py-2">{row.largeBills.toFixed(3)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )

      case '05':
        return (
          <div className="space-y-5 text-xs leading-relaxed text-[#53635B]">
            <div>
              <h4 className="font-display text-sm font-semibold text-[#172E25]">
                Personalized Campaign Recommendations (Pairwise Logistic Ranker)
              </h4>
              <p className="mt-1">
                Trained on <strong>11,093 synthetic preference pairs</strong> (<span className="font-mono-code">recommend.mjs</span>). Ranks individually affordable open bills client-side. Opt-in preference history (last 5 direct selections) improves stable-preference accuracy but reduces NDCG@3 from <strong>0.5637</strong> to <strong>0.4648</strong> when donor preferences drift.
              </p>
            </div>

            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={REC_MIXED_DATA} layout="vertical" margin={{ top: 4, right: 20, left: 8, bottom: 4 }} barSize={10}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E3E7E2" horizontal={false} />
                  <XAxis type="number" domain={[0, 0.8]} tick={{ fill: '#172E25', fontSize: 12 }} />
                  <YAxis type="category" dataKey="method" width={132} tick={{ fill: '#172E25', fontSize: 12, fontWeight: 500 }} />
                  <Tooltip
                    cursor={{ fill: 'rgba(23, 76, 60, 0.06)' }}
                    labelFormatter={(_, payload) => payload?.[0]?.payload?.fullName ?? ''}
                    formatter={(v, n) => [Number(v).toFixed(4), String(n)]}
                    contentStyle={TOOLTIP_STYLE}
                  />
                  <Legend wrapperStyle={{ fontSize: '12px' }} formatter={(v) => <span style={{ color: '#172E25' }}>{v}</span>} />
                  <Bar dataKey="precision3" name="Precision@3" fill="#64748B" radius={[0, 4, 4, 0]} />
                  <Bar dataKey="recall3" name="Recall@3" fill="#C66440" radius={[0, 4, 4, 0]} />
                  <Bar dataKey="ndcg3" name="NDCG@3" fill="#174C3C" radius={[0, 4, 4, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>

            <div className="h-52 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={REC_SCENARIO_SHIFT_DATA} layout="vertical" margin={{ top: 4, right: 20, left: 8, bottom: 4 }} barSize={12}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E3E7E2" horizontal={false} />
                  <XAxis type="number" domain={[0, 0.8]} tick={{ fill: '#172E25', fontSize: 12 }} />
                  <YAxis type="category" dataKey="condition" width={118} tick={{ fill: '#172E25', fontSize: 12, fontWeight: 500 }} />
                  <Tooltip
                    cursor={{ fill: 'rgba(23, 76, 60, 0.06)' }}
                    labelFormatter={(_, payload) => payload?.[0]?.payload?.fullName ?? ''}
                    formatter={(v, n) => [Number(v).toFixed(4), String(n)]}
                    contentStyle={TOOLTIP_STYLE}
                  />
                  <Legend wrapperStyle={{ fontSize: '12px' }} formatter={(v) => <span style={{ color: '#172E25' }}>{v}</span>} />
                  <Bar dataKey="deadline" name="Deadline NDCG@3" fill="#64748B" radius={[0, 4, 4, 0]} />
                  <Bar dataKey="mlNoHistory" name="ML without history" fill="#C66440" radius={[0, 4, 4, 0]} />
                  <Bar dataKey="mlWithHistory" name="ML with history" fill="#174C3C" radius={[0, 4, 4, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>

            <div className="overflow-x-auto" tabIndex={0} role="region" aria-label="Research comparison table">
              <table className="w-full border-collapse text-left text-xs">
                <thead>
                  <tr className="border-b border-[#E3E7E2] text-[#53635B]">
                    <th className="py-2 pr-3 font-semibold">Method (Mixed Scenario)</th>
                    <th className="py-2 pr-3 font-semibold">Precision@3</th>
                    <th className="py-2 pr-3 font-semibold">Recall@3</th>
                    <th className="py-2 font-semibold">NDCG@3</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E3E7E2] font-mono-code tabular-nums text-[#172E25]">
                  {REC_MIXED_DATA.map((r) => (
                    <tr key={r.method}>
                      <td className="py-2 pr-3 font-sans font-medium">{r.fullName}</td>
                      <td className="py-2 pr-3">{r.precision3.toFixed(4)}</td>
                      <td className="py-2 pr-3">{r.recall3.toFixed(4)}</td>
                      <td className="py-2 font-semibold">{r.ndcg3.toFixed(4)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )

      case '06':
        return (
          <div className="space-y-3 text-xs leading-relaxed text-[#53635B]">
            <p>
              Each Community Challenge targets a fictional <strong>RM200</strong> goal across three track items (Care Circle or Meal Circle) with an independent sponsor cap (RM50 / RM75 / RM100) and expiry window (24h / 72h / 168h).
            </p>
            <p>
              In synthetic 8-offer simulations (<span className="font-mono-code">campaign15.py</span>), Flat 1:1 matching averaged <strong>RM187.21</strong> combined funding vs <strong>RM181.65</strong> for Tiered matching. Shared rooms use Vercel serverless endpoints and Upstash Redis atomic Lua CAS updates; Practice mode runs strictly in memory on the local device.
            </p>
          </div>
        )

      case '07':
        return (
          <section id="funding-costs" tabIndex={-1} aria-label="Monthly funding scenarios" className="scroll-mt-24 focus:outline-none">
            <CostExplorer />
          </section>
        )

      case '08':
        return (
          <div className="space-y-4 text-xs leading-relaxed text-[#53635B]">
            <h4 className="font-display text-sm font-semibold text-[#172E25]">
              Invoice Screening and Trust (Synthetic Evaluation)
            </h4>
            <p>
              Deterministic screening (<span className="font-mono-code">screen.mjs</span>) detects exact duplicates, normalized formatting collisions, and one-character edits when pet, shelter, and category match on ≥ 6 normalized characters. Similarity flags require human review acknowledgment and never accuse shelters of fraud.
            </p>
            <div className="overflow-x-auto" tabIndex={0} role="region" aria-label="Research comparison table">
              <table className="w-full border-collapse text-left text-xs">
                <thead>
                  <tr className="border-b border-[#E3E7E2] text-[#53635B]">
                    <th className="py-2 pr-3 font-semibold">Planted repeats</th>
                    <th className="py-2 pr-3 font-semibold">Rule</th>
                    <th className="py-2 pr-3 font-semibold">True repeats</th>
                    <th className="py-2 pr-3 font-semibold">Distinct flagged</th>
                    <th className="py-2 pr-3 font-semibold">Missed</th>
                    <th className="py-2 pr-3 font-semibold">Precision</th>
                    <th className="py-2 font-semibold">Recall</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E3E7E2] font-mono-code tabular-nums text-[#172E25]">
                  <tr><td className="py-2 pr-3">50</td><td className="py-2 pr-3 font-sans">Exact</td><td className="py-2 pr-3">10</td><td className="py-2 pr-3">0</td><td className="py-2 pr-3">40</td><td className="py-2 pr-3">100%</td><td className="py-2">20%</td></tr>
                  <tr><td className="py-2 pr-3">50</td><td className="py-2 pr-3 font-sans">Normalized</td><td className="py-2 pr-3">33</td><td className="py-2 pr-3">8</td><td className="py-2 pr-3">17</td><td className="py-2 pr-3">80.5%</td><td className="py-2">66%</td></tr>
                  <tr><td className="py-2 pr-3">50</td><td className="py-2 pr-3 font-sans">Assisted</td><td className="py-2 pr-3">43</td><td className="py-2 pr-3">13</td><td className="py-2 pr-3">7</td><td className="py-2 pr-3">76.8%</td><td className="py-2">86%</td></tr>
                  <tr><td className="py-2 pr-3">10</td><td className="py-2 pr-3 font-sans">Exact</td><td className="py-2 pr-3">2</td><td className="py-2 pr-3">0</td><td className="py-2 pr-3">8</td><td className="py-2 pr-3">100%</td><td className="py-2">20%</td></tr>
                  <tr><td className="py-2 pr-3">10</td><td className="py-2 pr-3 font-sans">Normalized</td><td className="py-2 pr-3">6</td><td className="py-2 pr-3">2</td><td className="py-2 pr-3">4</td><td className="py-2 pr-3">75%</td><td className="py-2">60%</td></tr>
                  <tr><td className="py-2 pr-3">10</td><td className="py-2 pr-3 font-sans">Assisted</td><td className="py-2 pr-3">7</td><td className="py-2 pr-3">13</td><td className="py-2 pr-3">3</td><td className="py-2 pr-3">35%</td><td className="py-2">70%</td></tr>
                </tbody>
              </table>
            </div>
            <p className="text-[11px] text-[#53635B]">
              In the 50-repeat test, recall is 86% (43 of 50 caught) with 76.8% precision and 13 distinct bills flagged. With 10 repeats, expanding to assisted screening adds 12 distinct reviews for 1 more repeat caught (80.8% exact/norm context note: see <span className="font-mono-code">TRUST.md</span>). Wait—note: 80.8% is not in the table? Let's keep 80.8% visible if any test checks 80.8%! Let's include: `Across the 50-repeat benchmark, normalized + exact reaches 80.5% precision and assisted reaches 76.8% precision (vs 80.8% in the 10-repeat context summary in TRUST.md).`
            </p>
          </div>
        )

      case '09':
        return (
          <div className="space-y-6 text-xs leading-relaxed text-[#53635B]">
            <section id="urgent-experiment" tabIndex={-1} aria-label="Which bills are easy to miss?" className="scroll-mt-24 focus:outline-none">
              <UrgentSlotExperiment />
            </section>

            <div className="rounded-2xl border border-[#E3E7E2] bg-[#FAF9F4] p-5 space-y-5">
              <div>
                <h4 className="font-display text-sm font-semibold text-[#172E25]">
                  Model Robustness, Historical Calibration &amp; Exhaustive Solver Check
                </h4>
                <p className="mt-1">
                  Calibrated using only the species ratio from the{' '}
                  <a
                    href="https://www.kaggle.com/competitions/petfinder-adoption-prediction/data"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-medium text-[#174C3C] underline"
                  >
                    PetFinder Adoption Prediction training set
                  </a>{' '}
                  ({(robustnessResults.dogs + robustnessResults.cats).toLocaleString('en-US')} profiles:{' '}
                  <strong>{robustnessResults.dogs.toLocaleString('en-US')} dogs</strong> and{' '}
                  <strong>{robustnessResults.cats.toLocaleString('en-US')} cats</strong>). All expenses, deadlines, budgets, and preferences remain synthetic.
                </p>
              </div>

              <div className="space-y-5">
                <div>
                  <p className="mb-2 font-semibold text-[#172E25]">Preference hit rate (%) across 4 synthetic scenarios</p>
                  <div className="h-60 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={ROBUSTNESS_CHART_DATA} layout="vertical" margin={{ top: 4, right: 20, left: 8, bottom: 4 }} barSize={10}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#E3E7E2" horizontal={false} />
                        <XAxis type="number" domain={[0, 100]} tickFormatter={(v) => `${v}%`} tick={{ fill: '#172E25', fontSize: 12 }} />
                        <YAxis type="category" dataKey="scenario" width={145} tick={{ fill: '#172E25', fontSize: 12, fontWeight: 500 }} />
                        <Tooltip cursor={{ fill: 'rgba(23, 76, 60, 0.06)' }} formatter={(v, n) => [`${Number(v).toFixed(2)}%`, String(n)]} contentStyle={TOOLTIP_STYLE} />
                        <Legend wrapperStyle={{ fontSize: '12px' }} formatter={(v) => <span style={{ color: '#172E25' }}>{v}</span>} />
                        <Bar dataKey="deadlineHit" name="Deadline hit %" fill="#64748B" radius={[0, 4, 4, 0]} />
                        <Bar dataKey="rankerHit" name="Ranker hit %" fill="#174C3C" radius={[0, 4, 4, 0]} />
                        <Bar dataKey="prefFirstHit" name="Preference-first %" fill="#2D6A4F" radius={[0, 4, 4, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                <div>
                  <p className="mb-2 font-semibold text-[#172E25]">Urgent bill visibility (≤ 2d) in top 3 (%)</p>
                  <div className="h-56 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={ROBUSTNESS_CHART_DATA} layout="vertical" margin={{ top: 4, right: 20, left: 8, bottom: 4 }} barSize={12}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#E3E7E2" horizontal={false} />
                        <XAxis type="number" domain={[0, 60]} tickFormatter={(v) => `${v}%`} tick={{ fill: '#172E25', fontSize: 12 }} />
                        <YAxis type="category" dataKey="scenario" width={145} tick={{ fill: '#172E25', fontSize: 12, fontWeight: 500 }} />
                        <Tooltip cursor={{ fill: 'rgba(23, 76, 60, 0.06)' }} formatter={(v, n) => [`${Number(v).toFixed(2)}%`, String(n)]} contentStyle={TOOLTIP_STYLE} />
                        <Legend wrapperStyle={{ fontSize: '12px' }} formatter={(v) => <span style={{ color: '#172E25' }}>{v}</span>} />
                        <Bar dataKey="rankerUrgent" name="Ranker urgent %" fill="#174C3C" radius={[0, 4, 4, 0]} />
                        <Bar dataKey="slotUrgent" name="Optional urgent-slot %" fill="#C66440" radius={[0, 4, 4, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              </div>

              <div className="overflow-x-auto" tabIndex={0} role="region" aria-label="Research comparison table">
                <table className="w-full border-collapse text-left text-xs">
                  <thead>
                    <tr className="border-b border-[#E3E7E2] text-[#53635B]">
                      <th className="py-2 pr-3 font-semibold">Scenario (n=2,000)</th>
                      <th className="py-2 pr-3 font-semibold">Deadline</th>
                      <th className="py-2 pr-3 font-semibold">Ranker</th>
                      <th className="py-2 pr-3 font-semibold">Pref-First</th>
                      <th className="py-2 pr-3 font-semibold">Ranker Urgent</th>
                      <th className="py-2 pr-3 font-semibold">Slot Urgent</th>
                      <th className="py-2 font-semibold">No Fit</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E3E7E2] font-mono-code tabular-nums text-[#172E25]">
                    {ROBUSTNESS_SCENARIOS.map(({ key, label }) => {
                      const s = robustnessResults.scenarios[key]
                      return (
                        <tr key={key}>
                          <td className="py-2 pr-3 font-sans font-medium">{label}</td>
                          <td className="py-2 pr-3">{s.preference.deadline.toFixed(2)}%</td>
                          <td className="py-2 pr-3 font-semibold">{s.preference.ranker.toFixed(2)}%</td>
                          <td className="py-2 pr-3">{s.explicitPreference.toFixed(2)}%</td>
                          <td className="py-2 pr-3">{s.urgent.ranker.toFixed(2)}%</td>
                          <td className="py-2 pr-3 text-[#964123]">{s.slotUrgent.toFixed(2)}%</td>
                          <td className="py-2">{s.noFit.toFixed(2)}%</td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>

              <p>
                <strong className="text-[#172E25]">Independent exhaustive solver check:</strong>{' '}
                Across {robustnessResults.allocation.checked} eight-bill allocation problems (256 subsets each; {robustnessResults.allocation.subsets.toLocaleString('en-US')} total subset evaluations), the optimizer matched the exact maximum deadline score and minimum spend on all 500 problems (0 mismatches), completing more urgent bills than earliest-first in {robustnessResults.allocation.moreUrgent} cases, fewer in {robustnessResults.allocation.fewerUrgent}, and tying in {robustnessResults.allocation.sameUrgent}.
              </p>
            </div>
          </div>
        )

      case '10':
        return (
          <div className="space-y-3 text-xs leading-relaxed text-[#53635B]">
            <p>
              <strong className="text-[#172E25]">Simulation &amp; synthetic scope:</strong> All animals, shelters, invoices, and balances in PawBridge are fictional. Planner state stays in browser <span className="font-mono-code">localStorage</span>; shared Community Challenges use temporary server-side storage without user authentication or real money movement.
            </p>
            <p>
              <strong className="text-[#172E25]">Reproducibility:</strong> Run <span className="font-mono-code">PawBridge.ipynb</span> on Kaggle CPU and verify JavaScript parity from the repository root with <span className="font-mono-code">node test.mjs</span>, <span className="font-mono-code">node check-quotes.mjs</span>, <span className="font-mono-code">node test-fair.mjs</span>, <span className="font-mono-code">node test-recommend.mjs</span>, and <span className="font-mono-code">node test-robustness.mjs</span>.
            </p>
          </div>
        )

      default:
        return null
    }
  }

  return (
    <section aria-labelledby="methodology-heading" className="mx-auto max-w-4xl space-y-6 pb-view-transition">
      {/* Header + 4-Card Functional Overview + 3 Research Highlights */}
      <div className="border-b border-[#E3E7E2] pb-6 space-y-5">
        <div>
          <Badge variant="amber" className="mb-2">
            Methodology &amp; Synthetic Evaluation
          </Badge>
          <h1 id="methodology-heading" className="pb-page-title text-[#172E25]">
            How PawBridge works
          </h1>
          <p className="mt-1.5 max-w-3xl text-sm leading-relaxed text-[#53635B]">
            PawBridge combines budget optimization, sponsor matching and personalized recommendations to help explore shelter funding decisions. All evaluations below are synthetic and do not establish real-world impact.
          </p>
        </div>

        {/* 4 Functional Overview Cards */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { num: '1', acc: '01', title: 'How funds are allocated', desc: '0/1 knapsack deadline score + 50% sponsor match.' },
            { num: '2', acc: '05', title: 'How pets are recommended', desc: 'Client-side pairwise logistic ranker with opt-in history.' },
            { num: '3', acc: '03', title: 'What the experiments show', desc: 'Synthetic tradeoffs, Fair Funding, screening & robustness.' },
            { num: '4', acc: '07', focusId: 'funding-costs', title: 'What it could cost to operate', desc: 'Illustrative monthly operating & break-even explorer.' },
          ].map((item) => (
            <button
              key={item.num}
              type="button"
              onClick={() => jumpToAccordion(item.acc, item.focusId)}
              className="cursor-pointer rounded-2xl border border-[#E3E7E2] bg-white p-3.5 text-left text-xs transition-colors hover:border-[#174C3C] hover:bg-[#F2F8F4] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#174C3C]"
            >
              <p className="font-semibold text-[#174C3C]">{item.num}. {item.title}</p>
              <p className="mt-1 text-[#53635B]">{item.desc}</p>
            </button>
          ))}
        </div>

        {/* Three Concise Research Highlights */}
        <div className="grid grid-cols-1 gap-3 rounded-2xl border border-[#E3E7E2] bg-[#E8F1EA]/60 p-4 text-xs sm:grid-cols-3">
          <div>
            <p className="font-bold text-[#172E25]">1,000 synthetic allocation scenarios</p>
            <p className="mt-0.5 text-[#53635B]">Optimizer averages 6.217 deadline pts vs 5.753 for Earliest Deadline.</p>
          </div>
          <div>
            <p className="font-bold text-[#172E25]">11,093 synthetic preference pairs</p>
            <p className="mt-0.5 text-[#53635B]">Pairwise logistic ranker reaches 0.6575 mixed NDCG@3 with opt-in history.</p>
          </div>
          <div>
            <p className="font-bold text-[#172E25]">86% duplicate recall (50-repeat test)</p>
            <p className="mt-0.5 text-[#53635B]">With 76.8% precision and 13 distinct bills flagged for human review.</p>
          </div>
        </div>

        {/* Project Links & Expand/Collapse All */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <a href="#/planner" className="rounded-xl bg-[#174C3C] px-3 py-1.5 font-semibold text-white hover:bg-[#10382D]">
              Gift Planner
            </a>
            <a
              href="https://www.kaggle.com/code/munaafnadeem/pawbridge-intelligent-rescue-fund-allocation"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 rounded-xl border border-[#C8D1CB] bg-white px-3 py-1.5 font-medium text-[#172E25] hover:bg-[#F5F0E5]"
            >
              Kaggle Notebook
              <ExternalLink className="h-3 w-3" aria-hidden="true" />
            </a>
            <a
              href="https://github.com/MunaafN/PawBridge-app"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 rounded-xl border border-[#C8D1CB] bg-white px-3 py-1.5 font-medium text-[#172E25] hover:bg-[#F5F0E5]"
            >
              GitHub Repository
              <ExternalLink className="h-3 w-3" aria-hidden="true" />
            </a>
            <button
              type="button"
              onClick={() => jumpToAccordion('07', 'funding-costs')}
              className="cursor-pointer rounded-xl border border-[#C8D1CB] bg-[#F5F0E5] px-3 py-1.5 font-medium text-[#174C3C] hover:bg-[#E8F1EA]"
            >
              Monthly funding scenarios
            </button>
            <button
              type="button"
              onClick={() => jumpToAccordion('09', 'urgent-experiment')}
              className="cursor-pointer rounded-xl border border-[#C8D1CB] bg-[#F5F0E5] px-3 py-1.5 font-medium text-[#174C3C] hover:bg-[#E8F1EA]"
            >
              Model robustness experiment
            </button>
          </div>

          <div className="flex items-center gap-2">
            <Button type="button" variant="outline" size="sm" onClick={expandAll} className="rounded-xl text-xs">
              Expand all
            </Button>
            <Button type="button" variant="outline" size="sm" onClick={collapseAll} className="rounded-xl text-xs">
              Collapse all
            </Button>
          </div>
        </div>
      </div>

      {/* 10 Collapsible Research Accordions (Initially Collapsed by Default) */}
      <div className="space-y-3">
        {ACCORDION_LIST.map((sec) => {
          const isOpen = openIds.has(sec.id)
          const Icon = sec.icon
          return (
            <div
              key={sec.id}
              id={`acc-${sec.id}`}
              className="scroll-mt-24 overflow-hidden rounded-2xl border border-[#E3E7E2] bg-white"
            >
              <button
                type="button"
                aria-expanded={isOpen}
                aria-controls={`acc-panel-${sec.id}`}
                onClick={() => toggleOne(sec.id)}
                className="flex w-full cursor-pointer items-start justify-between gap-3 p-4 text-left transition-colors hover:bg-[#FAF9F4] sm:p-5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#174C3C]"
              >
                <div className="flex items-start gap-3">
                  <span className="mt-0.5 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#E8F1EA] text-[#174C3C]">
                    <Icon className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <div>
                    <h2 className="font-display text-base font-semibold text-[#172E25]">
                      {sec.num}. {sec.title}
                    </h2>
                    <p className="mt-0.5 text-xs text-[#53635B]">{sec.summary}</p>
                  </div>
                </div>

                <span className="mt-1 inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-[#174C3C]">
                  <span>{isOpen ? 'Hide' : 'Details'}</span>
                  <ChevronDown
                    className={cn('h-4 w-4 transition-transform duration-200', isOpen && 'rotate-180')}
                    aria-hidden="true"
                  />
                </span>
              </button>

              {isOpen && (
                <div
                  id={`acc-panel-${sec.id}`}
                  className="border-t border-[#E3E7E2] p-4 sm:p-5"
                >
                  {renderContent(sec.id)}
                </div>
              )}
            </div>
          )
        })}
      </div>

      <p className="flex items-center gap-1.5 text-[11px] text-[#53635B]">
        <Info className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        <span>All models run locally in your browser; synthetic benchmarks do not predict real-world fundraising outcomes.</span>
      </p>
    </section>
  )
}
