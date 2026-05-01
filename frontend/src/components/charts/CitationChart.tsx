import { PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer } from 'recharts'
import { capitalize } from '../../utils'

interface CitationChartProps {
  data: Record<string, number>
  title?: string
}

const COLORS = ['#ef4444', '#f97316', '#eab308', '#22c55e', '#3b82f6', '#8b5cf6', '#ec4899', '#6b7280']

export function CitationDonutChart({ data }: CitationChartProps) {
  const chartData = Object.entries(data).map(([name, value]) => ({
    name: capitalize(name),
    value,
  }))

  return (
    <ResponsiveContainer width="100%" height={280}>
      <PieChart>
        <Pie
          data={chartData}
          cx="50%"
          cy="50%"
          innerRadius={65}
          outerRadius={100}
          paddingAngle={2}
          dataKey="value"
        >
          {chartData.map((_, index) => (
            <Cell key={index} fill={COLORS[index % COLORS.length]} strokeWidth={0} />
          ))}
        </Pie>
        <Tooltip
          contentStyle={{
            border: '2px solid #111827',
            borderRadius: 0,
            fontWeight: 700,
            fontSize: 12,
          }}
        />
        <Legend
          wrapperStyle={{ fontSize: 11, fontWeight: 700 }}
          iconType="square"
          iconSize={10}
        />
      </PieChart>
    </ResponsiveContainer>
  )
}
