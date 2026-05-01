import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from 'recharts'
import type { OccupancyReport } from '../../types'

interface OccupancyChartProps {
  data: OccupancyReport[]
}

export function OccupancyChart({ data }: OccupancyChartProps) {
  const chartData = data.map((d) => ({
    name: d.lot_name,
    Available: d.available,
    Occupied: d.occupied,
    Reserved: d.reserved,
  }))

  return (
    <ResponsiveContainer width="100%" height={280}>
      <BarChart data={chartData} margin={{ top: 5, right: 10, left: -10, bottom: 5 }}>
        <CartesianGrid strokeDasharray="0" stroke="#e5e7eb" vertical={false} />
        <XAxis dataKey="name" tick={{ fontSize: 11, fontWeight: 700 }} />
        <YAxis tick={{ fontSize: 11 }} />
        <Tooltip
          contentStyle={{
            border: '2px solid #111827',
            borderRadius: 0,
            fontWeight: 700,
            fontSize: 12,
          }}
        />
        <Bar dataKey="Available" fill="#22c55e" radius={0} />
        <Bar dataKey="Occupied" fill="#ef4444" radius={0} />
        <Bar dataKey="Reserved" fill="#facc15" radius={0} />
      </BarChart>
    </ResponsiveContainer>
  )
}
