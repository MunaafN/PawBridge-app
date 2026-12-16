import { Calculator, Lock, RotateCcw, Unlock, Wallet } from 'lucide-react'
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import type { SimulationReceipt } from '@/components/ReceiptView'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'

interface SponsorDashboardProps {
  startingPool: number
  poolRemaining: number
  hasConfirmedOnce: boolean
  receipts: SimulationReceipt[]
  onResetDemo: () => void
  onExploreMonthlyCosts: () => void
}

export function SponsorDashboard({
  startingPool,
  poolRemaining,
  hasConfirmedOnce,
  receipts,
  onResetDemo,
  onExploreMonthlyCosts,
}: SponsorDashboardProps) {
  const usedMatch = receipts.reduce((sum, r) => sum + r.sponsorMatch, 0)

  const chartData = [
    {
      name: 'Demo Sponsor Pool',
      used: usedMatch,
      remaining: poolRemaining,
    },
  ]

  const fundedRows = receipts.flatMap((r) =>
    r.items.map((item) => ({
      receiptId: r.receiptId,
      createdAt: r.createdAt,
      animalName: item.name,
      shelter: item.shelter,
      invoiceId: item.invoiceId,
      billRM: item.remainingRM,
      receiptTotal: r.totalFunded,
      receiptMatch: r.sponsorMatch,
    })),
  )

  return (
    <section aria-labelledby="sponsor-heading" className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#E4DDD0] pb-5">
        <div>
          <Badge variant="amber" className="mb-2">
            Simulation • Demo Sponsor View
          </Badge>
          <h2
            id="sponsor-heading"
            className="font-display text-2xl font-semibold text-[#1A2420] sm:text-3xl"
          >
            Sponsor matching pool &amp; funded items
          </h2>
          <p className="mt-1.5 max-w-2xl text-sm text-[#4B5952]">
            Tracks the simulated sponsor balance, matching deductions (up to half of each confirmed total, floored to whole RM), and completed fictional bills.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Badge variant={hasConfirmedOnce ? 'amber' : 'default'}>
            {hasConfirmedOnce ? (
              <>
                <Lock className="h-3 w-3" />
                Pool locked until reset
              </>
            ) : (
              <>
                <Unlock className="h-3 w-3" />
                Pool editable in Planner
              </>
            )}
          </Badge>
          <Button
            type="button"
            variant="secondary"
            size="sm"
            onClick={onExploreMonthlyCosts}
          >
            <Calculator className="h-3.5 w-3.5" />
            Explore monthly costs
          </Button>
          {hasConfirmedOnce && (
            <Button type="button" variant="outline" size="sm" onClick={onResetDemo}>
              <RotateCcw className="h-3.5 w-3.5" />
              Reset demo
            </Button>
          )}
        </div>
      </div>

      {/* Pool Metrics */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-lg border border-[#E4DDD0] bg-white p-5">
          <p className="text-xs font-medium text-[#4B5952]">Starting pool</p>
          <p className="font-mono-code tabular-nums mt-1 text-2xl font-semibold text-[#1A2420]">
            RM{startingPool}
          </p>
          <p className="mt-1 text-xs text-[#6E7B74]">
            {hasConfirmedOnce
              ? 'Locked after first confirmation'
              : 'Adjustable before first confirmation'}
          </p>
        </div>

        <div className="rounded-lg border border-[#E4DDD0] bg-white p-5">
          <p className="text-xs font-medium text-[#4B5952]">Sponsor match used</p>
          <p className="font-mono-code tabular-nums mt-1 text-2xl font-semibold text-[#B45309]">
            RM{usedMatch}
          </p>
          <p className="mt-1 text-xs text-[#6E7B74]">
            Across {receipts.length} {receipts.length === 1 ? 'confirmation' : 'confirmations'}
          </p>
        </div>

        <div className="rounded-lg border border-[#E4DDD0] bg-white p-5">
          <p className="text-xs font-medium text-[#4B5952]">Remaining pool</p>
          <p className="font-mono-code tabular-nums mt-1 text-2xl font-semibold text-[#1B4332]">
            RM{poolRemaining}
          </p>
          <p className="mt-1 text-xs text-[#6E7B74]">
            Available for subsequent simulated plans
          </p>
        </div>
      </div>

      {/* Pool Utilization Chart */}
      <div className="rounded-lg border border-[#E4DDD0] bg-white p-5">
        <h3 className="font-display text-base font-semibold text-[#1A2420]">
          Pool utilization (RM)
        </h3>
        <div className="mt-3 h-28 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={chartData}
              layout="vertical"
              margin={{ top: 4, right: 16, left: 4, bottom: 4 }}
              barSize={28}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#E4DDD0" horizontal={false} />
              <XAxis
                type="number"
                tickFormatter={(v) => `RM${v}`}
                tick={{ fill: '#4B5952', fontSize: 12 }}
                allowDecimals={false}
              />
              <YAxis
                type="category"
                dataKey="name"
                width={136}
                tick={{ fill: '#1A2420', fontSize: 12, fontWeight: 500 }}
              />
              <Tooltip
                formatter={(value, name) => [`RM${value}`, String(name)]}
                contentStyle={{
                  backgroundColor: '#FAF7F2',
                  border: '1px solid #CFC5B4',
                  borderRadius: '6px',
                  fontSize: '12px',
                }}
              />
              <Bar dataKey="used" name="Match used" stackId="pool" fill="#B45309" />
              <Bar
                dataKey="remaining"
                name="Remaining pool"
                stackId="pool"
                fill="#1B4332"
                radius={[0, 4, 4, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Funded Items Ledger */}
      <div className="rounded-lg border border-[#E4DDD0] bg-white p-5">
        <div className="mb-3 flex items-center gap-2">
          <Wallet className="h-5 w-5 text-[#1B4332]" />
          <h3 className="font-display text-lg font-semibold text-[#1A2420]">
            Funded fictional items
          </h3>
        </div>

        {fundedRows.length === 0 ? (
          <p className="py-6 text-center text-sm text-[#6E7B74]">
            No items have been funded in this simulation yet. Confirm a plan in the Donor Planner to see sponsor allocations here.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-[#E4DDD0] text-[#4B5952]">
                  <th className="py-2 pr-4 font-semibold">Receipt</th>
                  <th className="py-2 pr-4 font-semibold">Animal</th>
                  <th className="py-2 pr-4 font-semibold">Fictional Shelter</th>
                  <th className="py-2 pr-4 font-semibold">Invoice ID</th>
                  <th className="py-2 pr-4 font-semibold">Bill RM</th>
                  <th className="py-2 font-semibold">Tx Match</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E4DDD0] text-[#1A2420]">
                {fundedRows.map((row) => (
                  <tr key={`${row.receiptId}-${row.invoiceId}`}>
                    <td className="py-2.5 pr-4 font-mono-code">{row.receiptId}</td>
                    <td className="py-2.5 pr-4 font-medium">{row.animalName}</td>
                    <td className="py-2.5 pr-4 text-[#4B5952]">{row.shelter}</td>
                    <td className="py-2.5 pr-4 font-mono-code text-[#4B5952]">{row.invoiceId}</td>
                    <td className="py-2.5 pr-4 font-mono-code tabular-nums font-semibold">
                      RM{row.billRM}
                    </td>
                    <td className="py-2.5 font-mono-code tabular-nums text-[#B45309]">
                      RM{row.receiptMatch} (of RM{row.receiptTotal})
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </section>
  )
}
