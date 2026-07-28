import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'
import { SectionEmptyState } from '@/components/ui/AsyncState'
import { LineChart as LineChartIcon } from 'lucide-react'

// Professional custom tooltip
const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div className="rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] p-3 shadow-lg dark:border-[var(--color-border-dark)] dark:bg-[var(--color-surface-dark)]">
        <p className="mb-2 text-xs font-medium text-[var(--color-muted)]">{label}</p>
        <div className="flex items-center gap-2">
          <div className="h-2 w-2 rounded-full bg-[#4F46E5]" />
          <span className="text-sm font-medium text-[var(--color-ink)] dark:text-[var(--color-ink-dark)]">Health Score:</span>
          <span className="font-data text-sm font-bold text-[var(--color-accent)]">{payload[0].value}/100</span>
        </div>
      </div>
    )
  }
  return null
}

// Small trend line used inside the Business Health Score hero widget.
export function HealthTrendChart({ data }) {
  if (!data || data.length === 0) {
    return (
      <div className="flex h-[220px] items-center justify-center">
        <SectionEmptyState icon={LineChartIcon} message="Upload more data to visualize trends." />
      </div>
    )
  }

  return (
    <ResponsiveContainer width="100%" height={220}>
      <LineChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="currentColor" className="text-gray-200 dark:text-white/5" />
        <XAxis dataKey="period" tick={{ fontSize: 12, fill: 'var(--color-muted)' }} axisLine={false} tickLine={false} dy={10} />
        <YAxis domain={[0, 100]} tick={{ fontSize: 12, fill: 'var(--color-muted)' }} axisLine={false} tickLine={false} width={40} dx={-10} />
        <Tooltip content={<CustomTooltip />} />
        <Line type="monotone" dataKey="score" stroke="#4F46E5" strokeWidth={2.5} dot={{ r: 3 }} activeDot={{ r: 5 }} />
      </LineChart>
    </ResponsiveContainer>
  )
}
