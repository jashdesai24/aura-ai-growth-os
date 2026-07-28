// src/pages/DashboardPage.jsx
import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import { Card } from '@/components/ui/Card'
import { StatCard } from '@/components/ui/StatCard'
import { Badge } from '@/components/ui/Badge'
import { PulseDot } from '@/components/ui/PulseDot'
import { ForecastChart } from '@/components/charts/ForecastChart'
import { DecisionFeedItem } from '@/components/dashboard/DecisionFeedItem'
import {
  AlertTriangle,
  TrendingUp as OppIcon,
  Bell,
  Package,
  Crown,
  Zap,
  Sparkles,
} from 'lucide-react'
import { decisions } from '@/data/decisionData'
import { useAppData } from '@/hooks/useAppData'
import { useBackendResource } from '@/hooks/useBackendResource'
import { api } from '@/services/apiClient'
import { getLocalDashboard, getLocalAlerts, getLocalAIInsights } from '@/services/localFallback'
import { fetchAndGenerateAIInsights } from '@/services/aiInsightEngine'
import { ErrorState, FallbackBanner, SectionEmptyState } from '@/components/ui/AsyncState'
import { formatCurrency } from '@/utils/format'
import { ExecutiveSummaryCard } from '@/components/dashboard/ExecutiveSummaryCard'
import { KpiComparisonCard } from '@/components/dashboard/KpiComparisonCard'
import { OpportunityPanel } from '@/components/dashboard/OpportunityPanel'
import { RiskPanel } from '@/components/dashboard/RiskPanel'
import { ExportReportButton } from '@/components/dashboard/ExportReportButton'

const fadeUp = {
  hidden: { opacity: 0, y: 14 },
  show: { opacity: 1, y: 0 },
}

function DashboardSkeleton() {
  return (
    <div className="space-y-6 animate-pulse">
      <div className="flex items-center justify-between">
        <div className="h-10 w-48 rounded-lg bg-gray-200 dark:bg-white/10" />
        <div className="h-8 w-32 rounded-lg bg-gray-200 dark:bg-white/10" />
      </div>
      <div className="h-40 rounded-[var(--radius-card)] bg-gray-200 dark:bg-white/5" />
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <div className="h-[200px] rounded-[var(--radius-card)] bg-gray-200 dark:bg-white/5 lg:col-span-1" />
        <div className="grid grid-cols-2 gap-4 lg:col-span-2">
          <div className="h-[96px] rounded-[var(--radius-card)] bg-gray-200 dark:bg-white/5" />
          <div className="h-[96px] rounded-[var(--radius-card)] bg-gray-200 dark:bg-white/5" />
          <div className="h-[96px] rounded-[var(--radius-card)] bg-gray-200 dark:bg-white/5" />
          <div className="h-[96px] rounded-[var(--radius-card)] bg-gray-200 dark:bg-white/5" />
        </div>
      </div>
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <div className="h-64 rounded-[var(--radius-card)] bg-gray-200 dark:bg-white/5 lg:col-span-2" />
        <div className="h-64 rounded-[var(--radius-card)] bg-gray-200 dark:bg-white/5 lg:col-span-1" />
      </div>
    </div>
  )
}

// Premium-pass hero page: SaaS-grade polish. Structural skeletons, robust empty states,
// consistent typographic hierarchy, and responsive grid alignment.
export function DashboardPage() {
  const { dataVersion } = useAppData()
  const dashboard = useBackendResource(api.getDashboard, getLocalDashboard, [dataVersion])
  const aiInsights = useBackendResource(fetchAndGenerateAIInsights, getLocalAIInsights, [dataVersion])
  const alertsRes = useBackendResource(api.getAlerts, getLocalAlerts, [dataVersion])

  if (dashboard.loading || aiInsights.loading || alertsRes.loading) return <DashboardSkeleton />
  if (!dashboard.data) return <ErrorState message={dashboard.error} onRetry={dashboard.retry} />

  const {
    isDemoData,
    fileName,
    businessHealthScore,
    kpis,
    forecastData,
    topProducts,
    topCustomers,
    quickActions,
  } = dashboard.data
  const topDecisions = decisions.slice(0, 3)

  // Smart Alerts
  const alertsData = alertsRes.data
  const recentAlerts = alertsData
    ? alertsData.alerts.slice(0, 5).map((a) => ({ id: a.id, type: a.type, text: a.text }))
    : []
  const upcomingRisks = alertsData
    ? alertsData.alerts.filter((a) => a.type === 'danger').map((a) => ({ id: a.id, text: a.text, impact: a.priority === 'high' ? 'High' : 'Medium' }))
    : []
  const businessOpportunities = alertsData
    ? alertsData.opportunities.map((o) => ({ id: o.id, text: o.text, impact: o.impact }))
    : []

  return (
    <div className="space-y-6">
      <motion.div
        initial="hidden"
        animate="show"
        variants={fadeUp}
        transition={{ duration: 0.4 }}
        className="flex items-center justify-between"
      >
        <div>
          <h1 className="text-xl font-semibold text-[var(--color-ink)] dark:text-[var(--color-ink-dark)]">Dashboard</h1>
          <p className="mt-0.5 text-sm text-[var(--color-muted)] dark:text-[var(--color-muted-dark)]">
            Here's what's happening with your business today.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <ExportReportButton aiInsightsData={aiInsights.data} disabled={aiInsights.data.isEmpty} />
          <div className="hidden items-center gap-2 rounded-full border border-[var(--color-border)] px-3 py-1.5 text-xs font-medium text-[var(--color-muted)] dark:border-[var(--color-border-dark)] sm:flex">
            <PulseDot />
            {isDemoData ? 'Showing demo data' : `Showing data from ${fileName}`}
          </div>
        </div>
      </motion.div>

      {isDemoData && (
        <Link
          to="/app/settings"
          className="block rounded-lg border border-dashed border-[var(--color-border)] px-4 py-2.5 text-xs text-[var(--color-muted)] transition-colors hover:border-[var(--color-accent)] hover:text-[var(--color-accent)] dark:border-[var(--color-border-dark)]"
        >
          This is demo data. Upload your own CSV in Settings to see your real numbers →
        </Link>
      )}

      <ExecutiveSummaryCard insights={aiInsights.data} />

      {(dashboard.isFallback || aiInsights.isFallback || alertsRes.isFallback) && <FallbackBanner onRetry={dashboard.retry} />}

      {/* Row 1: Business Health + KPIs */}
      <motion.div
        initial="hidden"
        animate="show"
        variants={fadeUp}
        transition={{ duration: 0.45, delay: 0.05 }}
        className="grid grid-cols-1 gap-4 lg:grid-cols-3"
      >
        <Card className="relative flex flex-col justify-between overflow-hidden lg:col-span-1">
          <div className="pointer-events-none absolute -right-8 -top-8 h-28 w-28 rounded-full bg-[var(--color-accent-soft)] blur-2xl dark:bg-[var(--color-accent-soft-dark)]" />
          <div>
            <div className="relative flex items-center gap-2">
              <PulseDot />
              <p className="text-xs font-medium uppercase tracking-wide text-[var(--color-muted)]">Business Health Score</p>
            </div>
            <p className="font-data relative mt-3 text-4xl font-bold">{businessHealthScore.score}</p>
            <p className={`relative mt-2 text-xs font-medium ${businessHealthScore.change < 0 ? 'text-red-600 dark:text-red-400' : 'text-green-600 dark:text-green-400'}`}>
              {businessHealthScore.change > 0 ? '+' : ''}{businessHealthScore.change} pts vs last month
            </p>
            {!aiInsights.data.isEmpty && (
              <p className="relative mt-1 text-xs text-[var(--color-muted)]">
                BI Score: <span className="font-data font-medium text-[var(--color-ink)] dark:text-[var(--color-ink-dark)]">{aiInsights.data.businessIntelligenceScore.overall}/100</span>
              </p>
            )}
          </div>
          <Link to="/app/business-health" className="relative mt-4 inline-flex items-center text-xs font-medium text-[var(--color-accent)] hover:underline">
            View breakdown →
          </Link>
        </Card>
        <div className="grid grid-cols-2 gap-4 lg:col-span-2">
          {kpis.map((kpi) => (
            <StatCard key={kpi.id} {...kpi} />
          ))}
        </div>
      </motion.div>

      {/* Row 2: Forecast + Recent AI Decisions */}
      <motion.div
        initial="hidden"
        animate="show"
        variants={fadeUp}
        transition={{ duration: 0.45, delay: 0.1 }}
        className="grid grid-cols-1 gap-4 md:grid-cols-3"
      >
        <Card className="flex flex-col lg:col-span-2">
          <div className="mb-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Zap size={15} className="text-[var(--color-accent)]" />
              <p className="text-sm font-semibold">Sales Forecast</p>
            </div>
            <Link to="/app/forecast" className="inline-flex items-center text-xs font-medium text-[var(--color-accent)] hover:underline">View details →</Link>
          </div>
          <ForecastChart data={forecastData} />
        </Card>
        <Card className="flex flex-col lg:col-span-1">
          <div className="mb-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Sparkles size={15} className="text-[var(--color-accent)]" />
              <p className="text-sm font-semibold">AI Decision Center</p>
            </div>
            <Link to="/app/decision-center" className="inline-flex items-center text-xs font-medium text-[var(--color-accent)] hover:underline">See all →</Link>
          </div>
          <div className="flex-1">
            {topDecisions.length === 0 ? (
              <SectionEmptyState icon={Sparkles} message="No AI decisions generated for this dataset." />
            ) : (
              <div className="divide-y divide-[var(--color-border)] dark:divide-[var(--color-border-dark)]">
                {topDecisions.map((d) => (
                  <DecisionFeedItem key={d.id} decision={d} />
                ))}
              </div>
            )}
          </div>
        </Card>
      </motion.div>

      {/* Row 3: Top Products, Top Customers, Quick Actions */}
      <motion.div
        initial="hidden"
        animate="show"
        variants={fadeUp}
        transition={{ duration: 0.45, delay: 0.15 }}
        className="grid grid-cols-1 gap-4 md:grid-cols-3"
      >
        <Card>
          <div className="mb-4 flex items-center gap-2">
            <Package size={15} className="text-[var(--color-accent)]" />
            <p className="text-sm font-semibold">Top Products</p>
          </div>
          {topProducts.length === 0 ? (
            <SectionEmptyState icon={Package} message="No product data available yet." />
          ) : (
            <ul className="divide-y divide-[var(--color-border)] dark:divide-[var(--color-border-dark)]">
              {topProducts.map((p) => (
                <li key={p.name} className="flex items-center justify-between px-1 py-3 text-sm transition-colors hover:bg-gray-50/50 dark:hover:bg-white/5 sm:-mx-1 sm:rounded-sm">
                  <span className="truncate pr-2 font-medium text-[var(--color-ink)] dark:text-[var(--color-ink-dark)]">{p.name}</span>
                  <span className="font-data shrink-0 text-[var(--color-muted)]">{formatCurrency(p.revenue, { compact: true })}</span>
                </li>
              ))}
            </ul>
          )}
        </Card>
        <Card>
          <div className="mb-4 flex items-center gap-2">
            <Crown size={15} className="text-[var(--color-accent)]" />
            <p className="text-sm font-semibold">Top Customers</p>
          </div>
          {topCustomers.length === 0 ? (
            <SectionEmptyState icon={Crown} message="No customer data available." />
          ) : (
            <ul className="divide-y divide-[var(--color-border)] dark:divide-[var(--color-border-dark)]">
              {topCustomers.map((c) => (
                <li key={c.name} className="flex items-center justify-between px-1 py-3 text-sm transition-colors hover:bg-gray-50/50 dark:hover:bg-white/5 sm:-mx-1 sm:rounded-sm">
                  <span className="font-medium text-[var(--color-ink)] dark:text-[var(--color-ink-dark)]">{c.name}</span>
                  <span className="font-data text-[var(--color-muted)]">{formatCurrency(c.ltv, { compact: true })}</span>
                </li>
              ))}
            </ul>
          )}
        </Card>
        <Card>
          <p className="mb-4 text-sm font-semibold">Quick Actions</p>
          {quickActions.length === 0 ? (
            <SectionEmptyState message="No actions available." />
          ) : (
            <ul className="space-y-2.5">
              {quickActions.map((a) => (
                <li key={a.id}>
                  <button className="w-full rounded-lg border border-[var(--color-border)] px-3 py-2.5 text-left text-sm font-medium transition-colors hover:border-[var(--color-accent)] hover:bg-gray-50 dark:border-[var(--color-border-dark)] dark:hover:bg-white/5">
                    {a.label}
                  </button>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </motion.div>

      {/* Row 4: Alerts, Risks, Opportunities */}
      <motion.div
        initial="hidden"
        animate="show"
        variants={fadeUp}
        transition={{ duration: 0.45, delay: 0.2 }}
        className="grid grid-cols-1 gap-4 md:grid-cols-3"
      >
        <Card>
          <div className="mb-4 flex items-center gap-2">
            <Bell size={15} className="text-[var(--color-danger)]" />
            <p className="text-sm font-semibold">Recent Alerts</p>
          </div>
          {recentAlerts.length === 0 ? (
            <SectionEmptyState icon={Bell} message="No alerts detected." />
          ) : (
            <ul className="divide-y divide-[var(--color-border)] dark:divide-[var(--color-border-dark)]">
              {recentAlerts.map((a) => (
                <li key={a.id} className="flex items-start gap-2.5 px-1 py-3 text-sm transition-colors hover:bg-gray-50/50 dark:hover:bg-white/5 sm:-mx-1 sm:rounded-sm">
                  <Badge variant={a.type === 'danger' ? 'danger' : 'warning'} className="mt-0.5 shrink-0">•</Badge>
                  <span className="leading-snug text-[var(--color-ink)] dark:text-[var(--color-ink-dark)]">{a.text}</span>
                </li>
              ))}
            </ul>
          )}
        </Card>
        <Card>
          <div className="mb-4 flex items-center gap-2">
            <AlertTriangle size={15} className="text-[var(--color-warning)]" />
            <p className="text-sm font-semibold">Upcoming Risks</p>
          </div>
          {upcomingRisks.length === 0 ? (
            <SectionEmptyState icon={AlertTriangle} message="No upcoming risks." />
          ) : (
            <ul className="divide-y divide-[var(--color-border)] dark:divide-[var(--color-border-dark)]">
              {upcomingRisks.map((r) => (
                <li key={r.id} className="flex items-center justify-between px-1 py-3 text-sm transition-colors hover:bg-gray-50/50 dark:hover:bg-white/5 sm:-mx-1 sm:rounded-sm">
                  <span className="pr-2 font-medium text-[var(--color-ink)] dark:text-[var(--color-ink-dark)]">{r.text}</span>
                  <Badge variant="danger" className="shrink-0">{r.impact}</Badge>
                </li>
              ))}
            </ul>
          )}
        </Card>
        <Card>
          <div className="mb-4 flex items-center gap-2">
            <OppIcon size={15} className="text-[var(--color-success)]" />
            <p className="text-sm font-semibold">Business Opportunities</p>
          </div>
          {businessOpportunities.length === 0 ? (
            <SectionEmptyState icon={OppIcon} message="No opportunities identified." />
          ) : (
            <ul className="divide-y divide-[var(--color-border)] dark:divide-[var(--color-border-dark)]">
              {businessOpportunities.map((o) => (
                <li key={o.id} className="flex items-center justify-between px-1 py-3 text-sm transition-colors hover:bg-gray-50/50 dark:hover:bg-white/5 sm:-mx-1 sm:rounded-sm">
                  <span className="pr-2 font-medium text-[var(--color-ink)] dark:text-[var(--color-ink-dark)]">{o.text}</span>
                  <Badge variant="success" className="shrink-0">{o.impact}</Badge>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </motion.div>

      {/* Row 5 (Sprint 10B): KPI Comparison Cards */}
      {!aiInsights.data.isEmpty && (
        <motion.div
          initial="hidden"
          animate="show"
          variants={fadeUp}
          transition={{ duration: 0.45, delay: 0.25 }}
          className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4"
        >
          <KpiComparisonCard label="Revenue" format="currency" {...aiInsights.data.comparisons.revenue} />
          <KpiComparisonCard label="Orders" format="number" {...aiInsights.data.comparisons.orders} />
          <KpiComparisonCard label="Customers" format="number" {...aiInsights.data.comparisons.customers} />
          <KpiComparisonCard label="Products" format="number" {...aiInsights.data.comparisons.products} />
        </motion.div>
      )}

      {/* Row 6 (Sprint 10B): Opportunity Panel + Risk Panel */}
      {!aiInsights.data.isEmpty && (
        <motion.div
          initial="hidden"
          animate="show"
          variants={fadeUp}
          transition={{ duration: 0.45, delay: 0.3 }}
          className="grid grid-cols-1 gap-4 lg:grid-cols-2"
        >
          <OpportunityPanel opportunities={aiInsights.data.opportunities} metrics={aiInsights.data.metrics} trends={aiInsights.data.trends} />
          <RiskPanel risks={aiInsights.data.risks} />
        </motion.div>
      )}
    </div>
  )
}