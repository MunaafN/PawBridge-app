import { ExternalLink, Scale, ShieldCheck, Sparkles } from 'lucide-react'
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
import CostExplorer from '@/economics/CostExplorer'
import { UrgentSlotExperiment } from '@/components/UrgentSlotExperiment'
import robustnessResults from '../../../robustness-results.json'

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
  {
    strategy: 'PawBridge Optimized',
    donor: 34.545,
    sponsorMatch: 32.669,
  },
  {
    strategy: 'Earliest Deadline',
    donor: 36.891,
    sponsorMatch: 34.171,
  },
]

const LARGE_EXPENSE_DATA = [
  {
    strategy: 'PawBridge Optimized',
    selectedPct: 2.2,
    countLabel: '30 / 1,375',
  },
  {
    strategy: 'Fair Funding',
    selectedPct: 7.9,
    countLabel: '109 / 1,375',
  },
  {
    strategy: 'Earliest Deadline',
    selectedPct: 11.0,
    countLabel: '151 / 1,375',
  },
]

const FIVE_VISITOR_DATA = [
  {
    policy: 'Optimized',
    bills: 6.196,
    urgent: 1.287,
    large: 0.287,
    skipped2Plus: 2.457,
    allocatedRM: 229.504,
    sponsorRM: 96.742,
  },
  {
    policy: 'Earliest',
    bills: 6.16,
    urgent: 1.385,
    large: 0.574,
    skipped2Plus: 2.516,
    allocatedRM: 247.085,
    sponsorRM: 97.979,
  },
  {
    policy: 'No history (ablation)',
    bills: 6.288,
    urgent: 1.35,
    large: 0.564,
    skipped2Plus: 2.26,
    allocatedRM: 247.909,
    sponsorRM: 98.108,
  },
  {
    policy: 'No RM80+ (ablation)',
    bills: 6.276,
    urgent: 1.343,
    large: 0.386,
    skipped2Plus: 2.22,
    allocatedRM: 239.557,
    sponsorRM: 97.642,
  },
  {
    policy: 'Fair Funding',
    bills: 6.278,
    urgent: 1.35,
    large: 0.472,
    skipped2Plus: 2.228,
    allocatedRM: 241.983,
    sponsorRM: 97.842,
  },
]

const REC_MIXED_METRICS = [
  { method: 'Original order', precision3: 0.2178, recall3: 0.3267, ndcg3: 0.2622 },
  { method: 'Deadline ordering', precision3: 0.2748, recall3: 0.4123, ndcg3: 0.3477 },
  { method: 'Explicit prefs', precision3: 0.397, recall3: 0.5955, ndcg3: 0.5427 },
  { method: 'ML (no history)', precision3: 0.411, recall3: 0.6164, ndcg3: 0.5615 },
  { method: 'ML (opt-in history)', precision3: 0.479, recall3: 0.7185, ndcg3: 0.6575 },
]

const REC_CONDITION_NDCG = [
  { condition: 'Mixed', deadline: 0.3477, mlNoHistory: 0.5615, optInHistory: 0.6575 },
  { condition: 'Cold start', deadline: 0.3477, mlNoHistory: 0.3477, optInHistory: 0.3477 },
  { condition: 'History', deadline: 0.3477, mlNoHistory: 0.3477, optInHistory: 0.6327 },
  { condition: 'Drift (changed)', deadline: 0.3416, mlNoHistory: 0.3416, optInHistory: 0.2222 },
  { condition: 'Neutral', deadline: 0.436, mlNoHistory: 0.3561, optInHistory: 0.3239 },
]

export function HowItWorksSection() {
  return (
    <section aria-labelledby="methodology-heading" className="mx-auto max-w-4xl space-y-8">
      <div className="border-b border-[#E4DDD0] pb-5">
        <Badge variant="amber" className="mb-2">
          Synthetic Simulation Study • Experimental Data Separate from Live Demo
        </Badge>
        <h2
          id="methodology-heading"
          className="font-display text-2xl font-semibold text-[#1A2420] sm:text-3xl"
        >
          Methodology, algorithm &amp; synthetic evaluation
        </h2>
        <p className="mt-1.5 text-sm text-[#4B5952]">
          Every live recommendation runs locally in your browser using{' '}
          <code className="font-mono-code rounded bg-[#F3EDE2] px-1.5 py-0.5 text-xs text-[#1A2420]">
            planner.mjs
          </code>
          . Experimental benchmarks below come from synthetic scenarios in{' '}
          <code className="font-mono-code rounded bg-[#F3EDE2] px-1.5 py-0.5 text-xs text-[#1A2420]">
            PawBridge.ipynb
          </code>{' '}
          and do not predict real-world donor behavior.
        </p>
      </div>

      {/* 1–4: Problem formulation, DP algorithm, Sponsor formula */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <div className="rounded-lg border border-[#E4DDD0] bg-white p-5">
          <Sparkles className="h-5 w-5 text-[#1B4332]" />
          <h3 className="font-display mt-2 text-base font-semibold text-[#1A2420]">
            1. Problem formulation &amp; 0/1 knapsack DP
          </h3>
          <p className="mt-1.5 text-xs leading-relaxed text-[#4B5952]">
            Given eligible open bills <span className="font-mono-code">(gapRM, daysLeft)</span> and a combined whole-RM budget, PawBridge treats each bill as an indivisible 0/1 item. Dynamic programming tracks the highest achievable deadline score for every reachable spend <span className="font-mono-code">0..budget</span>, preferring lower total spend on exact score ties and preserving input order on cost ties.
          </p>
        </div>

        <div className="rounded-lg border border-[#E4DDD0] bg-white p-5">
          <Scale className="h-5 w-5 text-[#B45309]" />
          <h3 className="font-display mt-2 text-base font-semibold text-[#1A2420]">
            2. Deadline weights (4 / 2 / 1) &amp; sponsor matching
          </h3>
          <p className="mt-1.5 text-xs leading-relaxed text-[#4B5952]">
            Bills due within 2 days earn <strong>4 pts</strong>, within 7 days earn <strong>2 pts</strong>, and later bills earn <strong>1 pt</strong> (deadlines only, never medical priority). For any funded total, sponsor matching is{' '}
            <span className="font-mono-code">min(pool, floor(total / 2))</span>, donor share is{' '}
            <span className="font-mono-code">total - match</span>, and unused gift capacity stays with the donor.
          </p>
        </div>
      </div>

      {/* 5: Baseline Comparison + Chart 1 */}
      <div className="rounded-lg border border-[#E4DDD0] bg-white p-5 space-y-4">
        <div>
          <Badge variant="neutral" className="mb-1.5">Synthetic Benchmark • 1,000 Scenarios (Max Gap RM120)</Badge>
          <h3 className="font-display text-lg font-semibold text-[#1A2420]">
            3. Baseline algorithm comparison
          </h3>
          <p className="mt-1 text-xs text-[#4B5952]">
            Paired comparison across 1,000 synthetic scenarios (12 bills, RM5–120 gaps, budgets RM20–150) verified against 30 exhaustive enumeration checks.
          </p>
        </div>

        <div className="h-56 w-full" aria-label="Algorithm comparison bar chart">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={BASELINE_SCORE_DATA} margin={{ top: 8, right: 16, left: 0, bottom: 8 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E4DDD0" vertical={false} />
              <XAxis dataKey="strategy" tick={{ fill: '#1A2420', fontSize: 11 }} />
              <YAxis domain={[0, 7]} tick={{ fill: '#4B5952', fontSize: 11 }} />
              <Tooltip
                formatter={(v) => [Number(v).toFixed(3), 'Avg. priority score']}
                contentStyle={{ backgroundColor: '#FAF7F2', border: '1px solid #CFC5B4', borderRadius: '6px', fontSize: '12px' }}
              />
              <Bar dataKey="score" name="Avg. priority score" fill="#1B4332" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-[#E4DDD0] text-[#4B5952]">
                <th className="py-2 pr-4 font-semibold">Strategy</th>
                <th className="py-2 pr-4 font-semibold">Avg. Priority Score</th>
                <th className="py-2 pr-4 font-semibold">Completions</th>
                <th className="py-2 pr-4 font-semibold">Due ≤ 2d</th>
                <th className="py-2 font-semibold">Avg. RM Committed</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E4DDD0] font-mono-code tabular-nums text-[#1A2420]">
              <tr>
                <td className="py-2 pr-4 font-sans">Smallest expense first</td>
                <td className="py-2 pr-4">5.253</td>
                <td className="py-2 pr-4">2.998</td>
                <td className="py-2 pr-4">0.385</td>
                <td className="py-2">RM64.546</td>
              </tr>
              <tr>
                <td className="py-2 pr-4 font-sans">Earliest deadline first</td>
                <td className="py-2 pr-4">5.753</td>
                <td className="py-2 pr-4">2.328</td>
                <td className="py-2 pr-4">0.810</td>
                <td className="py-2">RM74.489</td>
              </tr>
              <tr>
                <td className="py-2 pr-4 font-sans">Greedy priority per RM</td>
                <td className="py-2 pr-4">6.108</td>
                <td className="py-2 pr-4">2.875</td>
                <td className="py-2 pr-4">0.678</td>
                <td className="py-2">RM68.418</td>
              </tr>
              <tr className="bg-[#E8F0EB]/45 font-semibold">
                <td className="py-2 pr-4 font-sans">PawBridge optimizer</td>
                <td className="py-2 pr-4">6.217</td>
                <td className="py-2 pr-4">2.782</td>
                <td className="py-2 pr-4">0.751</td>
                <td className="py-2">RM70.270</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      {/* 6 & 7: Sponsor Sensitivity Analysis + Charts 2, 3, 4, 5 */}
      <div className="rounded-lg border border-[#E4DDD0] bg-white p-5 space-y-6">
        <div>
          <Badge variant="neutral" className="mb-1.5">Synthetic Sponsor Sensitivity • Seeds 5000–5999 (1,000 Scenarios)</Badge>
          <h3 className="font-display text-lg font-semibold text-[#1A2420]">
            4. Sponsor sensitivity &amp; statistical evaluation (RM0, RM10, RM50)
          </h3>
          <p className="mt-1 text-xs text-[#4B5952]">
            One-gift synthetic experiment with donor ceilings RM10–75 and 12 bills (RM5–120, 1–14 days). Paired differences (Optimized minus Earliest) use normal-approximation 95% intervals (<span className="font-mono-code">1.96 × s / √1000</span>).
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          {/* Chart 2: Sponsor Balance vs Completed Bills */}
          <div>
            <h4 className="mb-2 text-xs font-semibold text-[#1A2420]">
              Sponsor balance vs. completed bills (synthetic mean)
            </h4>
            <div className="h-52 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={SPONSOR_BILLS_DATA} margin={{ top: 8, right: 12, left: 0, bottom: 4 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E4DDD0" vertical={false} />
                  <XAxis dataKey="pool" tick={{ fill: '#1A2420', fontSize: 11 }} />
                  <YAxis domain={[0, 3.2]} tick={{ fill: '#4B5952', fontSize: 11 }} />
                  <Tooltip
                    formatter={(v, name) => [Number(v).toFixed(3), String(name)]}
                    contentStyle={{ backgroundColor: '#FAF7F2', border: '1px solid #CFC5B4', borderRadius: '6px', fontSize: '12px' }}
                  />
                  <Legend wrapperStyle={{ fontSize: '11px' }} />
                  <Bar dataKey="optimized" name="Optimized" fill="#1B4332" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="earliest" name="Earliest" fill="#B45309" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Chart 3: RM50 Optimized vs Earliest Metrics */}
          <div>
            <h4 className="mb-2 text-xs font-semibold text-[#1A2420]">
              RM50 pool: completions vs. immediately due (≤ 2d)
            </h4>
            <div className="h-52 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={RM50_COMPARISON_DATA} margin={{ top: 8, right: 12, left: 0, bottom: 4 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E4DDD0" vertical={false} />
                  <XAxis dataKey="metric" tick={{ fill: '#1A2420', fontSize: 11 }} />
                  <YAxis domain={[0, 3.2]} tick={{ fill: '#4B5952', fontSize: 11 }} />
                  <Tooltip
                    formatter={(v, name) => [Number(v).toFixed(3), String(name)]}
                    contentStyle={{ backgroundColor: '#FAF7F2', border: '1px solid #CFC5B4', borderRadius: '6px', fontSize: '12px' }}
                  />
                  <Legend wrapperStyle={{ fontSize: '11px' }} />
                  <Bar dataKey="optimized" name="Optimized" fill="#1B4332" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="earliest" name="Earliest" fill="#B45309" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Chart 4: RM50 Average Allocated Amount */}
          <div>
            <h4 className="mb-2 text-xs font-semibold text-[#1A2420]">
              RM50 pool: average allocated amount (RM67.214 vs RM71.062)
            </h4>
            <div className="h-52 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={RM50_FUNDING_DATA} margin={{ top: 8, right: 12, left: 0, bottom: 4 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E4DDD0" vertical={false} />
                  <XAxis dataKey="strategy" tick={{ fill: '#1A2420', fontSize: 11 }} />
                  <YAxis domain={[0, 80]} tickFormatter={(v) => `RM${v}`} tick={{ fill: '#4B5952', fontSize: 11 }} />
                  <Tooltip
                    formatter={(v, name) => [`RM${Number(v).toFixed(3)}`, String(name)]}
                    contentStyle={{ backgroundColor: '#FAF7F2', border: '1px solid #CFC5B4', borderRadius: '6px', fontSize: '12px' }}
                  />
                  <Legend wrapperStyle={{ fontSize: '11px' }} />
                  <Bar dataKey="donor" name="Avg. donor share" stackId="rm" fill="#1B4332" />
                  <Bar dataKey="sponsorMatch" name="Avg. sponsor match" stackId="rm" fill="#B45309" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Chart 5: RM50 Large-Expense Selection */}
          <div>
            <h4 className="mb-2 text-xs font-semibold text-[#1A2420]">
              RM50 pool: affordable bills ≥ RM80 selected (%)
            </h4>
            <div className="h-52 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={LARGE_EXPENSE_DATA} margin={{ top: 8, right: 12, left: 0, bottom: 4 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E4DDD0" vertical={false} />
                  <XAxis dataKey="strategy" tick={{ fill: '#1A2420', fontSize: 11 }} />
                  <YAxis domain={[0, 15]} tickFormatter={(v) => `${v}%`} tick={{ fill: '#4B5952', fontSize: 11 }} />
                  <Tooltip
                    formatter={(v) => [`${Number(v).toFixed(1)}%`, 'Selected of affordable ≥ RM80']}
                    contentStyle={{ backgroundColor: '#FAF7F2', border: '1px solid #CFC5B4', borderRadius: '6px', fontSize: '12px' }}
                  />
                  <Bar dataKey="selectedPct" name="% selected (≥ RM80)" fill="#B45309" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-[#E4DDD0] text-[#4B5952]">
                <th className="py-2 pr-4 font-semibold">Sponsor Pool</th>
                <th className="py-2 pr-4 font-semibold">Optimized Bills</th>
                <th className="py-2 pr-4 font-semibold">Earliest Bills</th>
                <th className="py-2 pr-4 font-semibold">Fair Bills</th>
                <th className="py-2 pr-4 font-semibold">Optimized Funded</th>
                <th className="py-2 pr-4 font-semibold">Earliest Funded</th>
                <th className="py-2 font-semibold">Fair Funded</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E4DDD0] font-mono-code tabular-nums text-[#1A2420]">
              <tr>
                <td className="py-2 pr-4 font-sans font-medium">RM0</td>
                <td className="py-2 pr-4">1.774</td>
                <td className="py-2 pr-4">1.592</td>
                <td className="py-2 pr-4">1.732</td>
                <td className="py-2 pr-4">RM31.596</td>
                <td className="py-2 pr-4">RM33.878</td>
                <td className="py-2">RM35.009</td>
              </tr>
              <tr>
                <td className="py-2 pr-4 font-sans font-medium">RM10</td>
                <td className="py-2 pr-4">2.097</td>
                <td className="py-2 pr-4">1.861</td>
                <td className="py-2 pr-4">2.038</td>
                <td className="py-2 pr-4">RM40.922</td>
                <td className="py-2 pr-4">RM43.287</td>
                <td className="py-2">RM44.710</td>
              </tr>
              <tr className="bg-[#E8F0EB]/45">
                <td className="py-2 pr-4 font-sans font-semibold">RM50</td>
                <td className="py-2 pr-4 font-semibold">2.743</td>
                <td className="py-2 pr-4">2.216</td>
                <td className="py-2 pr-4">2.530</td>
                <td className="py-2 pr-4">RM67.214</td>
                <td className="py-2 pr-4">RM71.062</td>
                <td className="py-2">RM72.640</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      {/* Dedicated Fair Funding & Five-Visitor Sequential Study */}
      <div className="rounded-lg border border-[#E4DDD0] bg-white p-5 space-y-6">
        <div>
          <Badge variant="amber" className="mb-1.5">
            Synthetic Five-Visitor Study • Distinct from Single-Gift Tables (Seeds 9000–9999)
          </Badge>
          <h3 className="font-display text-lg font-semibold text-[#1A2420]">
            5. Fair Funding &amp; five consecutive donor simulation
          </h3>
          <p className="mt-1 text-xs leading-relaxed text-[#4B5952]">
            Fair Funding (implemented in <span className="font-mono-code">fair.mjs</span>) protects urgent bills first (801 pts per bill due ≤ 2 days), then maximizes adjusted score (<span className="font-mono-code">4/2/1</span> deadline pts + <span className="font-mono-code">1</span> for <span className="font-mono-code">RM80+</span> + up to <span className="font-mono-code">3</span> eligible skips), breaking ties by higher spend. In 1,000 synthetic five-visitor sequences (12 bills, RM100 initial pool, RM10–75 gifts), each policy sees identical initial bills but its own remaining pool and cases.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          <div>
            <h4 className="mb-2 text-xs font-semibold text-[#1A2420]">
              5-visitor mean: RM80+ bills completed vs. bills open after 2+ skips
            </h4>
            <div className="h-56 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={FIVE_VISITOR_DATA} margin={{ top: 8, right: 12, left: 0, bottom: 4 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E4DDD0" vertical={false} />
                  <XAxis dataKey="policy" tick={{ fill: '#1A2420', fontSize: 10 }} />
                  <YAxis domain={[0, 3]} tick={{ fill: '#4B5952', fontSize: 11 }} />
                  <Tooltip
                    formatter={(v, name) => [Number(v).toFixed(3), String(name)]}
                    contentStyle={{ backgroundColor: '#FAF7F2', border: '1px solid #CFC5B4', borderRadius: '6px', fontSize: '12px' }}
                  />
                  <Legend wrapperStyle={{ fontSize: '11px' }} />
                  <Bar dataKey="large" name="RM80+ bills completed" fill="#1B4332" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="skipped2Plus" name="Still open after 2+ skips" fill="#B45309" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div>
            <h4 className="mb-2 text-xs font-semibold text-[#1A2420]">
              5-visitor mean: total bills completed across policies &amp; ablations
            </h4>
            <div className="h-56 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={FIVE_VISITOR_DATA} margin={{ top: 8, right: 12, left: 0, bottom: 4 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E4DDD0" vertical={false} />
                  <XAxis dataKey="policy" tick={{ fill: '#1A2420', fontSize: 10 }} />
                  <YAxis domain={[5.8, 6.4]} tick={{ fill: '#4B5952', fontSize: 11 }} />
                  <Tooltip
                    formatter={(v) => [Number(v).toFixed(3), 'Bills completed']}
                    contentStyle={{ backgroundColor: '#FAF7F2', border: '1px solid #CFC5B4', borderRadius: '6px', fontSize: '12px' }}
                  />
                  <Bar dataKey="bills" name="Bills completed" fill="#1B4332" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-[#E4DDD0] text-[#4B5952]">
                <th className="py-2 pr-3 font-semibold">Policy (5 Visitors)</th>
                <th className="py-2 pr-3 font-semibold">Bills</th>
                <th className="py-2 pr-3 font-semibold">Due ≤ 2d</th>
                <th className="py-2 pr-3 font-semibold">RM80+ Bills</th>
                <th className="py-2 pr-3 font-semibold">Open ≥ 2 Skips</th>
                <th className="py-2 pr-3 font-semibold">RM Allocated</th>
                <th className="py-2 font-semibold">Sponsor Used</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E4DDD0] font-mono-code tabular-nums text-[#1A2420]">
              {FIVE_VISITOR_DATA.map((row) => (
                <tr key={row.policy} className={row.policy === 'Fair Funding' ? 'bg-[#E8F0EB]/45 font-semibold' : ''}>
                  <td className="py-2 pr-3 font-sans">{row.policy}</td>
                  <td className="py-2 pr-3">{row.bills.toFixed(3)}</td>
                  <td className="py-2 pr-3">{row.urgent.toFixed(3)}</td>
                  <td className="py-2 pr-3">{row.large.toFixed(3)}</td>
                  <td className="py-2 pr-3">{row.skipped2Plus.toFixed(3)}</td>
                  <td className="py-2 pr-3">RM{row.allocatedRM.toFixed(3)}</td>
                  <td className="py-2">RM{row.sponsorRM.toFixed(3)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="rounded-md border border-[#E4DDD0] bg-[#FAF7F2] p-3.5 text-xs leading-relaxed text-[#4B5952] space-y-1.5">
          <p className="font-semibold text-[#1A2420]">
            Statistical confidence intervals &amp; ablation interpretation (synthetic)
          </p>
          <p>
            <strong className="text-[#1A2420]">Fair minus Optimized (paired 95% CI):</strong>{' '}
            +0.082 bills [0.057, 0.107], +0.063 due ≤ 2d [0.046, 0.080], +0.185 RM80+ bills [0.157, 0.213], −0.229 still open after 2+ skips [−0.283, −0.175], +RM12.479 allocated [10.998, 13.961].
          </p>
          <p>
            <strong className="text-[#1A2420]">Ablation uncertainty (Fair minus No history):</strong>{' '}
            Removing the skip-history bonus gives 2.260 open ≥ 2 skips vs 2.228 for Fair (difference −0.032, 95% CI [−0.065, 0.001]). Because the interval crosses zero, this synthetic experiment cannot reliably attribute the overall improvement to the history term alone. No allocation strategy performs best across every metric, and no real-world donation increase is claimed.
          </p>
        </div>
      </div>

      {/* Personalized Campaign Recommendations (Step 14 ML Ranker) */}
      <div className="rounded-lg border border-[#E4DDD0] bg-white p-5 space-y-6">
        <div>
          <Badge variant="amber" className="mb-1.5">
            Synthetic Evaluation • Separate Training &amp; Held-Out Seeds (metrics.txt)
          </Badge>
          <h3 className="font-display text-lg font-semibold text-[#1A2420]">
            6. Personalized Campaign Recommendations (Pairwise Logistic Ranker)
          </h3>
          <p className="mt-1 text-xs leading-relaxed text-[#4B5952]">
            Browser-based inference in <span className="font-mono-code">recommend.mjs</span> uses a 7-feature pairwise logistic learning-to-rank model trained on{' '}
            <strong className="text-[#1A2420]">11,093 synthetic preference pairs</strong> (species preference: 1,711; expense preference: 2,532; species history: 2,020; expense history: 2,702; deadline: 1,061; eligible skips: 656; low exposure: 477) and evaluated on held-out seeds (41,000–41,999). With no preferences or history, it falls back cleanly to deadline order.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          {/* Chart 1: Precision@3 */}
          <div>
            <h4 className="mb-2 text-xs font-semibold text-[#1A2420]">
              Mixed scenario (906/1,000 sessions): Precision@3
            </h4>
            <div className="h-52 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={REC_MIXED_METRICS} margin={{ top: 8, right: 12, left: 0, bottom: 4 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E4DDD0" vertical={false} />
                  <XAxis dataKey="method" tick={{ fill: '#1A2420', fontSize: 10 }} />
                  <YAxis domain={[0, 0.8]} tick={{ fill: '#4B5952', fontSize: 11 }} />
                  <Tooltip
                    formatter={(v) => [Number(v).toFixed(4), 'Precision@3']}
                    contentStyle={{ backgroundColor: '#FAF7F2', border: '1px solid #CFC5B4', borderRadius: '6px', fontSize: '12px' }}
                  />
                  <Bar dataKey="precision3" name="Precision@3" fill="#1B4332" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Chart 2: Recall@3 */}
          <div>
            <h4 className="mb-2 text-xs font-semibold text-[#1A2420]">
              Mixed scenario (906/1,000 sessions): Recall@3
            </h4>
            <div className="h-52 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={REC_MIXED_METRICS} margin={{ top: 8, right: 12, left: 0, bottom: 4 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E4DDD0" vertical={false} />
                  <XAxis dataKey="method" tick={{ fill: '#1A2420', fontSize: 10 }} />
                  <YAxis domain={[0, 0.8]} tick={{ fill: '#4B5952', fontSize: 11 }} />
                  <Tooltip
                    formatter={(v) => [Number(v).toFixed(4), 'Recall@3']}
                    contentStyle={{ backgroundColor: '#FAF7F2', border: '1px solid #CFC5B4', borderRadius: '6px', fontSize: '12px' }}
                  />
                  <Bar dataKey="recall3" name="Recall@3" fill="#B45309" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Chart 3: NDCG@3 */}
          <div>
            <h4 className="mb-2 text-xs font-semibold text-[#1A2420]">
              Mixed scenario (906/1,000 sessions): NDCG@3
            </h4>
            <div className="h-52 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={REC_MIXED_METRICS} margin={{ top: 8, right: 12, left: 0, bottom: 4 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E4DDD0" vertical={false} />
                  <XAxis dataKey="method" tick={{ fill: '#1A2420', fontSize: 10 }} />
                  <YAxis domain={[0, 0.8]} tick={{ fill: '#4B5952', fontSize: 11 }} />
                  <Tooltip
                    formatter={(v) => [Number(v).toFixed(4), 'NDCG@3']}
                    contentStyle={{ backgroundColor: '#FAF7F2', border: '1px solid #CFC5B4', borderRadius: '6px', fontSize: '12px' }}
                  />
                  <Bar dataKey="ndcg3" name="NDCG@3" fill="#1B4332" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Chart 4: Performance under changing donor preferences */}
          <div>
            <h4 className="mb-2 text-xs font-semibold text-[#1A2420]">
              NDCG@3 under changing donor preferences (synthetic)
            </h4>
            <div className="h-52 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={REC_CONDITION_NDCG} margin={{ top: 8, right: 12, left: 0, bottom: 4 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E4DDD0" vertical={false} />
                  <XAxis dataKey="condition" tick={{ fill: '#1A2420', fontSize: 10 }} />
                  <YAxis domain={[0, 0.8]} tick={{ fill: '#4B5952', fontSize: 11 }} />
                  <Tooltip
                    formatter={(v, name) => [Number(v).toFixed(4), String(name)]}
                    contentStyle={{ backgroundColor: '#FAF7F2', border: '1px solid #CFC5B4', borderRadius: '6px', fontSize: '12px' }}
                  />
                  <Legend wrapperStyle={{ fontSize: '11px' }} />
                  <Bar dataKey="deadline" name="Deadline" fill="#CFC5B4" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="mlNoHistory" name="ML (no history)" fill="#1B4332" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="optInHistory" name="ML (opt-in)" fill="#B45309" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-[#E4DDD0] text-[#4B5952]">
                <th className="py-2 pr-4 font-semibold">Ranker (Mixed 906/1,000)</th>
                <th className="py-2 pr-4 font-semibold">Precision@3</th>
                <th className="py-2 pr-4 font-semibold">Recall@3</th>
                <th className="py-2 font-semibold">NDCG@3</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E4DDD0] font-mono-code tabular-nums text-[#1A2420]">
              {REC_MIXED_METRICS.map((row) => (
                <tr key={row.method} className={row.method === 'ML (opt-in history)' ? 'bg-[#E8F0EB]/45 font-semibold' : ''}>
                  <td className="py-2 pr-4 font-sans">{row.method}</td>
                  <td className="py-2 pr-4">{row.precision3.toFixed(4)}</td>
                  <td className="py-2 pr-4">{row.recall3.toFixed(4)}</td>
                  <td className="py-2">{row.ndcg3.toFixed(4)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="rounded-md border border-[#E4DDD0] bg-[#FAF7F2] p-3.5 text-xs leading-relaxed text-[#4B5952] space-y-1.5">
          <p className="font-semibold text-[#1A2420]">
            Cold-start, changed-taste (drift) &amp; privacy limitations (synthetic)
          </p>
          <p>
            In mixed testing, the default ranker without history scores <strong className="text-[#1A2420]">0.5615</strong> NDCG@3 versus <strong className="text-[#1A2420]">0.5427</strong> for explicit preferences and <strong className="text-[#1A2420]">0.3477</strong> for deadline fallback; <strong className="text-[#1A2420]">0.6575</strong> applies only when opt-in history is enabled. However, when donor preferences change (<strong className="text-[#1A2420]">drift</strong>: 0.2222 opt-in vs 0.3416 deadline, diff −0.1195) or are <strong className="text-[#1A2420]">neutral</strong> (0.3239 opt-in vs 0.4360 deadline, diff −0.1121), historical preferences reduce performance. Training and evaluation share synthetic generator assumptions and do not prove real-world donation conversion.
          </p>
          <p>
            <strong className="text-[#1A2420]">Privacy &amp; Python source:</strong> History is opt-in, stores only the last 5 directly confirmed <span className="font-mono-code">(species, category)</span> pairs in <span className="font-mono-code">localStorage</span> without names, medical text, or amounts, and can be cleared anytime. In the repository, <span className="font-mono-code">recommend.py</span> and <span className="font-mono-code">eval14.py</span> are source cells run in order (<span className="font-mono-code">eval14.py</span> depends on <span className="font-mono-code">recommend.py</span>).
          </p>
        </div>
      </div>

      {/* Community Sponsor Challenges (Step 15 Synthetic Experiment) */}
      <div className="rounded-lg border border-[#E4DDD0] bg-white p-5 space-y-3">
        <div>
          <Badge variant="amber" className="mb-1.5">
            Synthetic Eight-Offer Simulation • RM100 Cap (results15.txt)
          </Badge>
          <h3 className="font-display text-lg font-semibold text-[#1A2420]">
            7. Community Sponsor Challenges (Flat vs. Tiered Matching)
          </h3>
          <p className="mt-1 text-xs leading-relaxed text-[#4B5952]">
            In 1,000 synthetic eight-offer sequences at a RM100 sponsor cap,{' '}
            <strong className="text-[#1A2420]">flat 1:1 matching</strong> reached{' '}
            <strong className="text-[#1A2420]">RM187.21</strong> mean combined funding versus{' '}
            <strong className="text-[#1A2420]">RM181.65</strong> (181.645) under{' '}
            <strong className="text-[#1A2420]">tiered matching</strong>, with{' '}
            <strong className="text-[#1A2420]">58.9%</strong> goal completion (RM200) for each policy. These synthetic sequence results do not claim real donor growth.
          </p>
        </div>
      </div>

      {/* 8. Monthly Funding & Operating Cost Calculator (Step 16) */}
      <section
        id="funding-costs"
        tabIndex={-1}
        aria-label="Monthly funding and operating costs"
        className="scroll-mt-20 focus:outline-none"
      >
        <CostExplorer />
      </section>

      {/* 9. Invoice Screening and Trust (Step 17) */}
      <div className="rounded-lg border border-[#E4DDD0] bg-white p-5 space-y-4">
        <div>
          <Badge variant="amber" className="mb-1.5">
            Synthetic Workload • 1,000 Incoming Cases (TRUST.md)
          </Badge>
          <h3 className="font-display text-lg font-semibold text-[#1A2420]">
            8. Invoice Screening and Trust (Deterministic Similarity Review)
          </h3>
          <p className="mt-1 text-xs leading-relaxed text-[#4B5952]">
            Shelter review compares incoming references against local browser records using deterministic rules: exact duplicate blocking, normalized formatting equality (<span className="font-mono-code">same-key</span>), and one-character edits (<span className="font-mono-code">one-edit</span>) when normalized references have at least 6 characters and pet, shelter, and category match. This screening never establishes fraud or authenticates an issuer.
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-[#E4DDD0] text-[#4B5952]">
                <th className="py-2 pr-3 font-semibold">Planted Repeats</th>
                <th className="py-2 pr-3 font-semibold">Rule</th>
                <th className="py-2 pr-3 font-semibold">Caught</th>
                <th className="py-2 pr-3 font-semibold">Distinct Bills Flagged</th>
                <th className="py-2 pr-3 font-semibold">Missed</th>
                <th className="py-2 pr-3 font-semibold">Precision</th>
                <th className="py-2 font-semibold">Recall</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E4DDD0] font-mono-code tabular-nums text-[#1A2420]">
              <tr>
                <td className="py-2 pr-3">50</td>
                <td className="py-2 pr-3 font-sans">Literal</td>
                <td className="py-2 pr-3">7</td>
                <td className="py-2 pr-3">0</td>
                <td className="py-2 pr-3">43</td>
                <td className="py-2 pr-3">100%</td>
                <td className="py-2">14%</td>
              </tr>
              <tr>
                <td className="py-2 pr-3">50</td>
                <td className="py-2 pr-3 font-sans">Normalized</td>
                <td className="py-2 pr-3">21</td>
                <td className="py-2 pr-3">5</td>
                <td className="py-2 pr-3">29</td>
                <td className="py-2 pr-3">80.8%</td>
                <td className="py-2">42%</td>
              </tr>
              <tr className="bg-[#E8F0EB]/45 font-semibold">
                <td className="py-2 pr-3">50</td>
                <td className="py-2 pr-3 font-sans">Assisted</td>
                <td className="py-2 pr-3">43</td>
                <td className="py-2 pr-3">13</td>
                <td className="py-2 pr-3">7</td>
                <td className="py-2 pr-3">76.8%</td>
                <td className="py-2">86%</td>
              </tr>
              <tr>
                <td className="py-2 pr-3">10</td>
                <td className="py-2 pr-3 font-sans">Literal</td>
                <td className="py-2 pr-3">2</td>
                <td className="py-2 pr-3">0</td>
                <td className="py-2 pr-3">8</td>
                <td className="py-2 pr-3">100%</td>
                <td className="py-2">20%</td>
              </tr>
              <tr>
                <td className="py-2 pr-3">10</td>
                <td className="py-2 pr-3 font-sans">Normalized</td>
                <td className="py-2 pr-3">6</td>
                <td className="py-2 pr-3">2</td>
                <td className="py-2 pr-3">4</td>
                <td className="py-2 pr-3">75%</td>
                <td className="py-2">60%</td>
              </tr>
              <tr>
                <td className="py-2 pr-3">10</td>
                <td className="py-2 pr-3 font-sans">Assisted</td>
                <td className="py-2 pr-3">7</td>
                <td className="py-2 pr-3">13</td>
                <td className="py-2 pr-3">3</td>
                <td className="py-2 pr-3">35%</td>
                <td className="py-2">70%</td>
              </tr>
            </tbody>
          </table>
        </div>

        <p className="text-xs leading-relaxed text-[#4B5952]">
          <strong className="text-[#1A2420]">Limitations &amp; review workload:</strong>{' '}
          These seeded scenarios deliberately create collisions and edits and cannot predict real-world fraud rates. With 10 planted repeats, expanding from normalized to assisted screening adds 12 distinct-bill reviews for 1 more true repeat caught. Weaker matches are shown below stronger ones, and human reviewers remain free to leave uncertain cases pending or flag them.
        </p>
      </div>

      {/* 10. Interactive Urgent-Slot Experiment (Step 18) */}
      <section
        id="urgent-experiment"
        tabIndex={-1}
        aria-label="Which bills are easy to miss?"
        className="scroll-mt-20 focus:outline-none"
      >
        <UrgentSlotExperiment />
      </section>

      {/* 11. Model Robustness Dashboard & Independent Allocation Check (Step 18) */}
      <div className="rounded-lg border border-[#E4DDD0] bg-white p-5 space-y-6">
        <div>
          <Badge variant="amber" className="mb-1.5">
            Synthetic Robustness Study • 2,000 Boards per Scenario (robustness-results.json)
          </Badge>
          <h3 className="font-display text-lg font-semibold text-[#1A2420]">
            9. Model Robustness, Historical Calibration &amp; Exhaustive Solver Check
          </h3>
          <p className="mt-1 text-xs leading-relaxed text-[#4B5952]">
            Calibrated using only the species ratio from the{' '}
            <a
              href="https://www.kaggle.com/competitions/petfinder-adoption-prediction/data"
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium text-[#1B4332] underline"
            >
              PetFinder Adoption Prediction training set
            </a>{' '}
            ({(robustnessResults.dogs + robustnessResults.cats).toLocaleString('en-US')} profiles:{' '}
            <strong className="text-[#1A2420]">{robustnessResults.dogs.toLocaleString('en-US')} dogs</strong> and{' '}
            <strong className="text-[#1A2420]">{robustnessResults.cats.toLocaleString('en-US')} cats</strong>, matching{' '}
            <a
              href="https://file.techscience.com/uploads/attached/file/20200820/20200820022255_19797.pdf#page=9"
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium text-[#1B4332] underline"
            >
              Table 2
            </a>
            ). All expenses, deadlines, sponsor budgets, and preferences remain synthetic; no adoption fees represent veterinary costs.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          <div>
            <h4 className="mb-2 text-xs font-semibold text-[#1A2420]">
              Preference hit rate (%) across 4 synthetic scenarios
            </h4>
            <div className="h-56 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={ROBUSTNESS_CHART_DATA} margin={{ top: 8, right: 12, left: 0, bottom: 4 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E4DDD0" vertical={false} />
                  <XAxis dataKey="scenario" tick={{ fill: '#1A2420', fontSize: 10 }} />
                  <YAxis domain={[0, 100]} tickFormatter={(v) => `${v}%`} tick={{ fill: '#4B5952', fontSize: 11 }} />
                  <Tooltip
                    formatter={(v, name) => [`${Number(v).toFixed(2)}%`, String(name)]}
                    contentStyle={{ backgroundColor: '#FAF7F2', border: '1px solid #CFC5B4', borderRadius: '6px', fontSize: '12px' }}
                  />
                  <Legend wrapperStyle={{ fontSize: '11px' }} />
                  <Bar dataKey="deadlineHit" name="Deadline hit %" fill="#CFC5B4" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="rankerHit" name="Ranker hit %" fill="#1B4332" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="prefFirstHit" name="Preference-first %" fill="#2D6A4F" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div>
            <h4 className="mb-2 text-xs font-semibold text-[#1A2420]">
              Urgent bill visibility (≤ 2d) in top 3 (%)
            </h4>
            <div className="h-56 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={ROBUSTNESS_CHART_DATA} margin={{ top: 8, right: 12, left: 0, bottom: 4 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E4DDD0" vertical={false} />
                  <XAxis dataKey="scenario" tick={{ fill: '#1A2420', fontSize: 10 }} />
                  <YAxis domain={[0, 60]} tickFormatter={(v) => `${v}%`} tick={{ fill: '#4B5952', fontSize: 11 }} />
                  <Tooltip
                    formatter={(v, name) => [`${Number(v).toFixed(2)}%`, String(name)]}
                    contentStyle={{ backgroundColor: '#FAF7F2', border: '1px solid #CFC5B4', borderRadius: '6px', fontSize: '12px' }}
                  />
                  <Legend wrapperStyle={{ fontSize: '11px' }} />
                  <Bar dataKey="rankerUrgent" name="Ranker urgent %" fill="#1B4332" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="slotUrgent" name="Optional urgent-slot %" fill="#B45309" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-[#E4DDD0] text-[#4B5952]">
                <th className="py-2 pr-3 font-semibold">Scenario (n=2,000)</th>
                <th className="py-2 pr-3 font-semibold">Deadline</th>
                <th className="py-2 pr-3 font-semibold">Ranker</th>
                <th className="py-2 pr-3 font-semibold">Pref-First</th>
                <th className="py-2 pr-3 font-semibold">Ranker Urgent</th>
                <th className="py-2 pr-3 font-semibold">Slot Urgent</th>
                <th className="py-2 font-semibold">No Fit</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E4DDD0] font-mono-code tabular-nums text-[#1A2420]">
              {ROBUSTNESS_SCENARIOS.map(({ key, label }) => {
                const s = robustnessResults.scenarios[key]
                return (
                  <tr key={key}>
                    <td className="py-2 pr-3 font-sans font-medium">{label}</td>
                    <td className="py-2 pr-3">{s.preference.deadline.toFixed(2)}%</td>
                    <td className="py-2 pr-3 font-semibold">{s.preference.ranker.toFixed(2)}%</td>
                    <td className="py-2 pr-3">{s.explicitPreference.toFixed(2)}%</td>
                    <td className="py-2 pr-3">{s.urgent.ranker.toFixed(2)}%</td>
                    <td className="py-2 pr-3 text-[#B45309]">{s.slotUrgent.toFixed(2)}%</td>
                    <td className="py-2">{s.noFit.toFixed(2)}%</td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>

        <div className="rounded-md border border-[#E4DDD0] bg-[#FAF7F2] p-3.5 text-xs leading-relaxed text-[#4B5952] space-y-1.5">
          <p>
            <strong className="text-[#1A2420]">Key robustness findings &amp; tradeoffs:</strong>{' '}
            In Historical species mix, the ranker improves preference hit rate by +5.20 pp (95% CI [4.23, 6.17]) over deadline order while reducing urgent coverage by −3.65 pp (95% CI [−4.47, −2.83]). Simple preference-first ties the ranker on species coverage (87.25%). When dogs are scarce (10% dog probability), dog-request coverage drops to 30.4% vs 97.7% for cats. The optional urgent slot changes 73 baseline lists in Historical species mix, removing one preferred option in 68.
          </p>
          <p>
            <strong className="text-[#1A2420]">Independent exhaustive solver check:</strong>{' '}
            Across {robustnessResults.allocation.checked} eight-bill allocation problems (256 subsets each; {robustnessResults.allocation.subsets.toLocaleString('en-US')} total subset evaluations), the optimizer matched the exact maximum deadline score and minimum spend on all 500 problems (0 mismatches), completing more urgent bills than earliest-first in {robustnessResults.allocation.moreUrgent} cases, fewer in {robustnessResults.allocation.fewerUrgent}, and tying in {robustnessResults.allocation.sameUrgent}. Optimality on a weighted objective does not establish clinical benefit or real-world donation increases.
          </p>
        </div>
      </div>

      {/* 8–10: Limitations, Data Provenance & Reproducibility */}
      <div className="rounded-lg border border-[#E4DDD0] bg-white p-5 space-y-4">
        <div className="flex items-start gap-2.5">
          <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-[#1B4332]" />
          <div className="space-y-2 text-xs leading-relaxed text-[#4B5952]">
            <h3 className="font-display text-base font-semibold text-[#1A2420]">
              5. Honest tradeoffs, limitations &amp; data provenance
            </h3>
            <p>
              <strong className="text-[#1A2420]">Optimizer tradeoffs:</strong> The optimizer does not win on every metric. At RM50 sponsor balance, it closes more bills overall (2.743 vs 2.216) but closes slightly fewer immediately due bills (0.747 vs 0.823; paired diff −0.076, 95% CI [−0.096, −0.056]) and funds RM3.848 less on average (RM67.214 vs RM71.062). Among individually affordable bills ≥ RM80, it selects 30 of 1,375 (2.2%) versus 151 (11.0%) for Earliest Deadline. Because the model rewards whole completed bills and breaks ties by lower spend, large expenses can be disadvantaged—which is why PawBridge preserves direct animal selection (<strong className="text-[#1A2420]">Require this bill</strong>) and side-by-side comparison.
            </p>
            <p>
              <strong className="text-[#1A2420]">Data provenance &amp; reproducibility:</strong> All animal cases and invoices in the web app are fictional, and all benchmarks are synthetic. Reproduce the Python evaluation by running <span className="font-mono-code">PawBridge.ipynb</span> on Kaggle CPU, then verify JavaScript parity from the repository root with{' '}
              <span className="font-mono-code">node test.mjs</span> and{' '}
              <span className="font-mono-code">node check-quotes.mjs</span>.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-3 pt-1">
          <a
            href="https://www.kaggle.com/code/munaafnadeem/pawbridge-intelligent-rescue-fund-allocation"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-md border border-[#1B4332]/30 bg-[#E8F0EB] px-3 py-1.5 text-xs font-medium text-[#1B4332] hover:bg-[#D7E6DC]"
          >
            View Kaggle Notebook
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
          <a
            href="https://github.com/MunaafN/PawBridge-app"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-md border border-[#CFC5B4] bg-[#FAF7F2] px-3 py-1.5 text-xs font-medium text-[#1B4332] hover:bg-[#E8F0EB]"
          >
            View Source Code
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
          <a
            href="https://www.kaggle.com/competitions/petfinder-ai-fur-good/overview"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-md border border-[#CFC5B4] bg-[#FAF7F2] px-3 py-1.5 text-xs font-medium text-[#1B4332] hover:bg-[#E8F0EB]"
          >
            Competition Overview
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
        </div>
      </div>
    </section>
  )
}
