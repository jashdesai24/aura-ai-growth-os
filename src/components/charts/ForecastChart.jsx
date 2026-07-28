import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'
import { formatCurrency } from '@/utils/format'
import { SectionEmptyState } from '@/components/ui/AsyncState'
import { LineChart as LineChartIcon } from 'lucide-react'

// Professional custom tooltip for the SaaS-grade dashboard
const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div className="rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] p-3 shadow-lg dark:border-[var(--color-border-dark)] dark:bg-[var(--color-surface-dark)]">
        <p className="mb-2 text-xs font-medium text-[var(--color-muted)]">{label}</p>
        <div className="space-y-1.5">
          {payload.map((entry, index) => (
            <div key={index} className="flex items-center justify-between gap-6">
              <div className="flex items-center gap-2">
                <div className="h-2 w-2 rounded-full" style={{ backgroundColor: entry.color }} />
                <span className="text-sm font-medium text-[var(--color-ink)] dark:text-[var(--color-ink-dark)]">{entry.name}</span>
              </div>
              <span className="font-data text-sm font-semibold text-[var(--color-ink)] dark:text-[var(--color-ink-dark)]">
                {formatCurrency(entry.value)}
              </span>
            </div>
          ))}
        </div>
      </div>
    )
  }
  return null
}

// Revenue history + forecast in one continuous line: solid area for actuals,
// dashed/lighter area for predicted months. Used on Dashboard and Sales Forecast page.
export function ForecastChart({ data }) {
  if (!data || data.length === 0) {
    return (
      <div className="flex h-[260px] items-center justify-center">
        <SectionEmptyState icon={LineChartIcon} message="Upload more data to visualize trends." />
      </div>
    )
  }

  return (
    <ResponsiveContainer width="100%" height={260}>
      <AreaChart data={data} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
        <defs>
          <linearGradient id="actualFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#4F46E5" stopOpacity={0.35} />
            <stop offset="100%" stopColor="#4F46E5" stopOpacity={0} />
          </linearGradient>
          <linearGradient id="forecastFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#4F46E5" stopOpacity={0.12} />
            <stop offset="100%" stopColor="#4F46E5" stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="currentColor" className="text-gray-200 dark:text-white/5" />
        <XAxis dataKey="month" tick={{ fontSize: 12, fill: 'var(--color-muted)' }} axisLine={false} tickLine={false} dy={10} />
        <YAxis
          tickFormatter={(v) => formatCurrency(v, { compact: true })}
          tick={{ fontSize: 12, fill: 'var(--color-muted)' }}
          axisLine={false}
          tickLine={false}
          width={60}
          dx={-10}
        />
        <Tooltip content={<CustomTooltip />} />
        <Area type="monotone" dataKey="actual" name="Actual Revenue" stroke="#4F46E5" strokeWidth={2} fill="url(#actualFill)" connectNulls />
        <Area type="monotone" dataKey="forecast" name="Forecast" stroke="#4F46E5" strokeWidth={2} strokeDasharray="5 5" fill="url(#forecastFill)" connectNulls />
      </AreaChart>
    </ResponsiveContainer>
  )
}
