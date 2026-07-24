// src/services/report/markdownExporter.js
// Markdown rendering + download (Sprint 10C, Part 1). Consumes the plain
// object built by reportData.js — this file only knows how to turn that
// object into Markdown and trigger a browser download. A future PDF exporter
// would be a sibling file (e.g. pdfExporter.js) consuming the same
// buildReportData() output, without touching this file.
import { formatCurrency } from '@/utils/format'

export function renderReportAsMarkdown(report) {
  const lines = []
  const dateStr = report.generatedAt.toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })

  lines.push('# VertexIQ Executive Report')
  lines.push('')
  lines.push(`_Generated ${dateStr} — ${report.isDemoData ? 'Demo Data' : `Source: ${report.fileName}`}_`)
  lines.push('')

  if (report.businessIntelligenceScore) {
    const bi = report.businessIntelligenceScore
    lines.push('## Business Intelligence Score')
    lines.push('')
    lines.push(`**Overall: ${bi.overall}/100**`)
    lines.push('')
    lines.push('| Category | Score |')
    lines.push('|---|---|')
    lines.push(`| Growth | ${bi.growth}/100 |`)
    lines.push(`| Retention | ${bi.retention}/100 |`)
    lines.push(`| Stability | ${bi.stability}/100 |`)
    lines.push(`| Risk | ${bi.risk}/100 |`)
    lines.push(`| Operations | ${bi.operations}/100 |`)
    lines.push('')
  }

  if (report.executiveInsights) {
    const ei = report.executiveInsights
    lines.push('## Executive Summary')
    lines.push('')
    lines.push('### Overview')
    lines.push(ei.overview)
    lines.push('')
    lines.push('### Key Wins')
    ei.keyWins.forEach((w) => lines.push(`- ${w}`))
    lines.push('')
    lines.push('### Key Risks')
    ei.keyRisks.forEach((r) => lines.push(`- ${r}`))
    lines.push('')
    lines.push('### Growth Opportunities')
    ei.growthOpportunities.forEach((o) => lines.push(`- ${o}`))
    lines.push('')
    lines.push('### Executive Recommendation')
    lines.push(ei.executiveRecommendation)
    lines.push('')
    lines.push('### Next Steps')
    ei.nextSteps.forEach((s, i) => lines.push(`${i + 1}. ${s}`))
    lines.push('')
  }

  if (report.comparisons) {
    lines.push('## KPI Comparison (Current vs. Previous Period)')
    lines.push('')
    lines.push('| Metric | Current | Previous | Change |')
    lines.push('|---|---|---|---|')
    const c = report.comparisons
    lines.push(`| Revenue | ${formatCurrency(c.revenue.current, { compact: true })} | ${formatCurrency(c.revenue.previous, { compact: true })} | ${c.revenue.percentage}% |`)
    lines.push(`| Orders | ${c.orders.current} | ${c.orders.previous} | ${c.orders.percentage}% |`)
    lines.push(`| Customers | ${c.customers.current} | ${c.customers.previous} | ${c.customers.percentage}% |`)
    lines.push(`| Products | ${c.products.current} | ${c.products.previous} | ${c.products.percentage}% |`)
    lines.push('')
  }

  if (report.opportunities?.length) {
    lines.push('## Opportunities')
    lines.push('')
    report.opportunities.forEach((o) => {
      lines.push(`- **${o.title}** (${o.priority} priority, score ${o.score}/100) — ${o.reason}`)
    })
    lines.push('')
  }

  if (report.risks?.length) {
    lines.push('## Risks')
    lines.push('')
    report.risks.forEach((r) => {
      lines.push(`- **${r.type}** (${r.severity}) — ${r.description}`)
    })
    lines.push('')
  }

  if (report.recommendations?.length) {
    lines.push('## Recommendations')
    lines.push('')
    report.recommendations.forEach((r) => {
      lines.push(`- **[${r.priority}] ${r.title}** (${r.category}) — ${r.explanation} _(Expected impact: ${r.expectedImpact})_`)
    })
    lines.push('')
  }

  return lines.join('\n')
}

// Browser-only: triggers a file download via a temporary object URL.
export function downloadMarkdownReport(report, filename = 'vertexiq-executive-report.md') {
  const markdown = renderReportAsMarkdown(report)
  const blob = new Blob([markdown], { type: 'text/markdown' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(url)
}