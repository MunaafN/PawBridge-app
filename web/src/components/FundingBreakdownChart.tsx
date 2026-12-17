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
      total: optimized.quote.total,
    },
    {
      name: 'Earliest Deadline',
      donor: earliest.quote.donor,
      sponsor: earliest.quote.match,
      unused: earliest.quote.unused,
      total: earliest.quote.total,
    },
    {
      name: 'Fair Funding',
      donor: fair.quote.donor,
      sponsor: fair.quote.match,
      unused: fair.quote.unused,
      total: fair.quote.total,
    },
  ]

  return (
    <div className="space-y-4">
      <div>
        <h3 className="font-display text-base font-semibold text-[#172E25]">
          Funding breakdown comparison (RM)
        </h3>
        <p className="text-xs text-[#53635B]">
          Compares donor share, sponsor match (up to half, floored), and unallocated gift ceiling across all three strategies.
        </p>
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
            <CartesianGrid strokeDasharray="3 3" stroke="#E3E7E2" horizontal={false} />
            <XAxis
              type="number"
              domain={[0, 'auto']}
              tickFormatter={(v) => `RM${v}`}
              tick={{ fill: '#172E25', fontSize: 12 }}
              axisLine={{ stroke: '#C8D1CB' }}
              allowDecimals={false}
            />
            <YAxis
              type="category"
              dataKey="name"
              width={132}
              tick={{ fill: '#172E25', fontSize: 12, fontWeight: 500 }}
              axisLine={{ stroke: '#C8D1CB' }}
            />
            <Tooltip
              cursor={{ fill: 'rgba(23, 76, 60, 0.06)' }}
              formatter={(value, name) => [`RM${value}`, String(name)]}
              contentStyle={{
                backgroundColor: '#FAF9F4',
                border: '1px solid #C8D1CB',
                borderRadius: '10px',
                fontSize: '12px',
                color: '#172E25',
              }}
              labelStyle={{ color: '#172E25', fontWeight: 600 }}
              itemStyle={{ color: '#172E25' }}
            />
            <Legend
              wrapperStyle={{ fontSize: '12px', paddingTop: '8px', color: '#172E25' }}
              formatter={(value) => <span style={{ color: '#172E25' }}>{value}</span>}
            />
            <Bar dataKey="donor" name="Donor share" stackId="a" fill="#174C3C" radius={[0, 0, 0, 0]} />
            <Bar dataKey="sponsor" name="Sponsor match" stackId="a" fill="#C66440" radius={[0, 0, 0, 0]} />
            <Bar dataKey="unused" name="Unused gift" stackId="a" fill="#64748B" radius={[0, 6, 6, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Accessible text/table alternative */}
      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-left text-xs">
          <thead>
            <tr className="border-b border-[#E3E7E2] text-[#53635B]">
              <th className="py-2 pr-3 font-semibold">Strategy</th>
              <th className="py-2 pr-3 font-semibold">Donor share</th>
              <th className="py-2 pr-3 font-semibold">Sponsor match</th>
              <th className="py-2 pr-3 font-semibold">Total covered</th>
              <th className="py-2 font-semibold">Unused limit</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E3E7E2] tabular-nums text-[#172E25]">
            {data.map((row) => (
              <tr key={row.name}>
                <td className="py-2 pr-3 font-medium">{row.name}</td>
                <td className="py-2 pr-3">RM{row.donor}</td>
                <td className="py-2 pr-3 text-[#964123]">RM{row.sponsor}</td>
                <td className="py-2 pr-3 font-semibold text-[#174C3C]">RM{row.total}</td>
                <td className="py-2">RM{row.unused}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
