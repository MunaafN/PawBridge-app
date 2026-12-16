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
    strategy: 'Earliest Deadline',
    selectedPct: 11.0,
    countLabel: '151 / 1,375',
  },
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
                <th className="py-2 pr-4 font-semibold">Optimized Funded</th>
                <th className="py-2 pr-4 font-semibold">Earliest Funded</th>
                <th className="py-2 font-semibold">Paired Points Diff (95% CI)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E4DDD0] font-mono-code tabular-nums text-[#1A2420]">
              <tr>
                <td className="py-2 pr-4 font-sans font-medium">RM0</td>
                <td className="py-2 pr-4">1.774</td>
                <td className="py-2 pr-4">1.592</td>
                <td className="py-2 pr-4">RM31.596</td>
                <td className="py-2 pr-4">RM33.878</td>
                <td className="py-2">+0.180 (0.140, 0.220)</td>
              </tr>
              <tr>
                <td className="py-2 pr-4 font-sans font-medium">RM10</td>
                <td className="py-2 pr-4">2.097</td>
                <td className="py-2 pr-4">1.861</td>
                <td className="py-2 pr-4">RM40.922</td>
                <td className="py-2 pr-4">RM43.287</td>
                <td className="py-2">+0.209 (0.171, 0.247)</td>
              </tr>
              <tr className="bg-[#E8F0EB]/45">
                <td className="py-2 pr-4 font-sans font-semibold">RM50</td>
                <td className="py-2 pr-4 font-semibold">2.743</td>
                <td className="py-2 pr-4">2.216</td>
                <td className="py-2 pr-4">RM67.214</td>
                <td className="py-2 pr-4">RM71.062</td>
                <td className="py-2">+0.534 (0.463, 0.606)</td>
              </tr>
            </tbody>
          </table>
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
