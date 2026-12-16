import { ExternalLink, Scale, ShieldCheck, Sparkles } from 'lucide-react'
import { Badge } from '@/components/ui/badge'

export function HowItWorksSection() {
  return (
    <section aria-labelledby="methodology-heading" className="mx-auto max-w-3xl space-y-6">
      <div>
        <Badge variant="amber" className="mb-2">
          Simulation • Synthetic Benchmark Summary
        </Badge>
        <h2
          id="methodology-heading"
          className="font-display text-2xl font-semibold text-[#1A2420]"
        >
          Methodology &amp; synthetic evaluation
        </h2>
        <p className="mt-1 text-sm text-[#4B5952]">
          Every calculation runs locally in your browser using the exact{' '}
          <code className="font-mono-code rounded bg-[#F3EDE2] px-1.5 py-0.5 text-xs text-[#1A2420]">
            planner.mjs
          </code>{' '}
          module. All benchmark scenarios below are synthetic.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-lg border border-[#E4DDD0] bg-white p-4">
          <Sparkles className="h-5 w-5 text-[#1B4332]" />
          <h3 className="font-display mt-2 text-base font-semibold text-[#1A2420]">
            0/1 Knapsack Model
          </h3>
          <p className="mt-1 text-xs leading-relaxed text-[#4B5952]">
            Selects a subset of complete bills within the combined donor + sponsor budget to maximize total deadline points, preferring lower total spend on ties.
          </p>
        </div>

        <div className="rounded-lg border border-[#E4DDD0] bg-white p-4">
          <Scale className="h-5 w-5 text-[#B45309]" />
          <h3 className="font-display mt-2 text-base font-semibold text-[#1A2420]">
            4 / 2 / 1 Deadline Weights
          </h3>
          <p className="mt-1 text-xs leading-relaxed text-[#4B5952]">
            Bills due within 2 days earn 4 pts, within 7 days earn 2 pts, and later bills earn 1 pt. Weights reflect deadlines only, never medical priority.
          </p>
        </div>

        <div className="rounded-lg border border-[#E4DDD0] bg-white p-4">
          <ShieldCheck className="h-5 w-5 text-[#1B4332]" />
          <h3 className="font-display mt-2 text-base font-semibold text-[#1A2420]">
            Sponsor Match Rule
          </h3>
          <p className="mt-1 text-xs leading-relaxed text-[#4B5952]">
            For any funded total, the sponsor pool covers up to half (floored to whole RM) capped by the remaining pool. Spare gift capacity is never silently spent.
          </p>
        </div>
      </div>

      {/* Synthetic Results: Max gap 120 */}
      <div className="rounded-lg border border-[#E4DDD0] bg-white p-5 space-y-5">
        <div>
          <h3 className="font-display text-lg font-semibold text-[#1A2420]">
            Synthetic simulation tradeoffs (from results.txt)
          </h3>
          <p className="mt-1 text-xs text-[#4B5952]">
            Averages across 1,000 synthetic scenarios (12 fictional bills, budgets RM20–150) verified against 30 exhaustive enumeration checks.
          </p>
        </div>

        <div>
          <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-[#4B5952]">
            Scenario Set A: Max bill gap RM120 (synthetic)
          </p>
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-[#E4DDD0] text-[#4B5952]">
                  <th className="py-2 pr-4 font-semibold">Strategy</th>
                  <th className="py-2 pr-4 font-semibold">Avg. Points</th>
                  <th className="py-2 pr-4 font-semibold">Completions</th>
                  <th className="py-2 pr-4 font-semibold">Due ≤ 2d</th>
                  <th className="py-2 pr-4 font-semibold">Large ≥ RM80</th>
                  <th className="py-2 font-semibold">Avg. RM Committed</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E4DDD0] font-mono-code tabular-nums text-[#1A2420]">
                <tr className="bg-[#E8F0EB]/45 font-semibold">
                  <td className="py-2 pr-4 font-sans">PawBridge (0/1 Knapsack)</td>
                  <td className="py-2 pr-4">6.217</td>
                  <td className="py-2 pr-4">2.782</td>
                  <td className="py-2 pr-4">0.751</td>
                  <td className="py-2 pr-4">0.050</td>
                  <td className="py-2">RM70.27</td>
                </tr>
                <tr>
                  <td className="py-2 pr-4 font-sans">Points per Ringgit (Ratio)</td>
                  <td className="py-2 pr-4">6.108</td>
                  <td className="py-2 pr-4">2.875</td>
                  <td className="py-2 pr-4">0.678</td>
                  <td className="py-2 pr-4">0.023</td>
                  <td className="py-2">RM68.42</td>
                </tr>
                <tr>
                  <td className="py-2 pr-4 font-sans">Earliest Deadline</td>
                  <td className="py-2 pr-4">5.753</td>
                  <td className="py-2 pr-4">2.328</td>
                  <td className="py-2 pr-4">0.810</td>
                  <td className="py-2 pr-4">0.169</td>
                  <td className="py-2">RM74.49</td>
                </tr>
                <tr>
                  <td className="py-2 pr-4 font-sans">Smallest Gap First</td>
                  <td className="py-2 pr-4">5.253</td>
                  <td className="py-2 pr-4">2.998</td>
                  <td className="py-2 pr-4">0.385</td>
                  <td className="py-2 pr-4">0.000</td>
                  <td className="py-2">RM64.55</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        <div>
          <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-[#4B5952]">
            Scenario Set B: Max bill gap RM250 (synthetic)
          </p>
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-[#E4DDD0] text-[#4B5952]">
                  <th className="py-2 pr-4 font-semibold">Strategy</th>
                  <th className="py-2 pr-4 font-semibold">Avg. Points</th>
                  <th className="py-2 pr-4 font-semibold">Completions</th>
                  <th className="py-2 pr-4 font-semibold">Due ≤ 2d</th>
                  <th className="py-2 pr-4 font-semibold">Large ≥ RM80</th>
                  <th className="py-2 font-semibold">Avg. RM Committed</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E4DDD0] font-mono-code tabular-nums text-[#1A2420]">
                <tr className="bg-[#E8F0EB]/45 font-semibold">
                  <td className="py-2 pr-4 font-sans">PawBridge (0/1 Knapsack)</td>
                  <td className="py-2 pr-4">3.944</td>
                  <td className="py-2 pr-4">1.901</td>
                  <td className="py-2 pr-4">0.413</td>
                  <td className="py-2 pr-4">0.104</td>
                  <td className="py-2">RM62.82</td>
                </tr>
                <tr>
                  <td className="py-2 pr-4 font-sans">Points per Ringgit (Ratio)</td>
                  <td className="py-2 pr-4">3.858</td>
                  <td className="py-2 pr-4">1.942</td>
                  <td className="py-2 pr-4">0.373</td>
                  <td className="py-2 pr-4">0.074</td>
                  <td className="py-2">RM60.79</td>
                </tr>
                <tr>
                  <td className="py-2 pr-4 font-sans">Earliest Deadline</td>
                  <td className="py-2 pr-4">3.752</td>
                  <td className="py-2 pr-4">1.707</td>
                  <td className="py-2 pr-4">0.433</td>
                  <td className="py-2 pr-4">0.212</td>
                  <td className="py-2">RM67.36</td>
                </tr>
                <tr>
                  <td className="py-2 pr-4 font-sans">Smallest Gap First</td>
                  <td className="py-2 pr-4">3.449</td>
                  <td className="py-2 pr-4">1.971</td>
                  <td className="py-2 pr-4">0.255</td>
                  <td className="py-2 pr-4">0.033</td>
                  <td className="py-2">RM57.71</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        <div className="rounded-md border border-[#E4DDD0] bg-[#FAF7F2] p-3.5 text-xs text-[#4B5952]">
          <p className="font-semibold text-[#1A2420]">Why offer donor choice?</p>
          <p className="mt-1">
            Earliest-deadline funded more bills due within 2 days (0.810 vs 0.751) and more large bills (≥ RM80), while PawBridge scored higher overall deadline points. Offering both side by side lets donors choose their preferred tradeoff.
          </p>
        </div>
      </div>

      {/* Competition & Notebook Links */}
      <div className="rounded-lg border border-[#E4DDD0] bg-white p-5">
        <h3 className="font-display text-base font-semibold text-[#1A2420]">
          Hackathon &amp; notebook provenance
        </h3>
        <p className="mt-1 text-xs text-[#4B5952]">
          Built for the Kaggle PetFinder.my AI Fur Good Research Hackathon. The notebook source (
          <code className="font-mono-code rounded bg-[#F3EDE2] px-1 py-0.5 text-[11px] text-[#1A2420]">
            PawBridge.ipynb
          </code>
          ) and synthetic test fixtures (
          <code className="font-mono-code rounded bg-[#F3EDE2] px-1 py-0.5 text-[11px] text-[#1A2420]">
            fixtures.json
          </code>
          ) are included in the project repository.
        </p>
        <div className="mt-3 flex flex-wrap gap-3">
          <a
            href="https://www.kaggle.com/competitions/petfinder-ai-fur-good/overview"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 rounded-md border border-[#CFC5B4] bg-[#FAF7F2] px-3 py-1.5 text-xs font-medium text-[#1B4332] hover:bg-[#E8F0EB]"
          >
            Kaggle Competition Overview
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
        </div>
      </div>
    </section>
  )
}
