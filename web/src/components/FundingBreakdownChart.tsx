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
import type { ComputedPlan } from '@/lib/planner'

interface FundingBreakdownChartProps {
  optimized: ComputedPlan
  earliest: ComputedPlan
  fair: ComputedPlan
}

export function FundingBreakdownChart({
  optimized,
  earliest,
  fair,
}: FundingBreakdownChartProps) {
  const data = [
    {
      name: 'PawBridge Optimized',
      donor: optimized.quote.donor,
      sponsor: optimized.quote.match,
      unused: optimized.quote.unused,
    },
    {
      name: 'Earliest Deadline',
      donor: earliest.quote.donor,
      sponsor: earliest.quote.match,
      unused: earliest.quote.unused,
    },
    {
      name: 'Fair Funding',
      donor: fair.quote.donor,
      sponsor: fair.quote.match,
      unused: fair.quote.unused,
    },
  ]

  return (
    <div className="rounded-lg border border-[#E4DDD0] bg-white p-4 sm:p-5">
      <div className="mb-3 flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h3 className="font-display text-base font-semibold text-[#1A2420]">
            Funding breakdown comparison (RM)
          </h3>
          <p className="text-xs text-[#4B5952]">
            Donor share, sponsor match (up to half, floored), and unallocated gift ceiling across all three strategies.
          </p>
        </div>
      </div>

      <div
        className="h-56 w-full"
        role="group"
        aria-label="Funding breakdown bar chart comparing PawBridge Optimized, Earliest Deadline, and Fair Funding"
      >
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={data}
            layout="vertical"
            margin={{ top: 4, right: 16, left: 4, bottom: 4 }}
            barSize={24}
          >
            <CartesianGrid strokeDasharray="3 3" stroke="#E4DDD0" horizontal={false} />
            <XAxis
              type="number"
              tickFormatter={(v) => `RM${v}`}
              tick={{ fill: '#4B5952', fontSize: 11 }}
              axisLine={{ stroke: '#CFC5B4' }}
              allowDecimals={false}
            />
            <YAxis
              type="category"
              dataKey="name"
              width={116}
              tick={{ fill: '#1A2420', fontSize: 11, fontWeight: 500 }}
              axisLine={{ stroke: '#CFC5B4' }}
            />
            <Tooltip
              formatter={(value, name) => [`RM${value}`, String(name)]}
              contentStyle={{
                backgroundColor: '#FAF7F2',
                border: '1px solid #CFC5B4',
                borderRadius: '6px',
                fontSize: '12px',
                color: '#1A2420',
              }}
            />
            <Legend wrapperStyle={{ fontSize: '12px', paddingTop: '8px' }} />
            <Bar dataKey="donor" name="Donor share" stackId="a" fill="#1B4332" radius={[0, 0, 0, 0]} />
            <Bar dataKey="sponsor" name="Sponsor match" stackId="a" fill="#B45309" radius={[0, 0, 0, 0]} />
            <Bar dataKey="unused" name="Unused gift" stackId="a" fill="#E4DDD0" radius={[0, 4, 4, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  )
}
