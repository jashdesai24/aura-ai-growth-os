import { Download } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { buildReportData, downloadMarkdownReport } from '@/services/reportExportService'

export function ExportReportButton({ aiInsightsData, disabled }) {
  const handleExport = () => {
    const report = buildReportData(aiInsightsData)
    downloadMarkdownReport(report)
  }

  return (
    <Button
      variant="secondary"
      onClick={handleExport}
      disabled={disabled}
      className="px-3 py-1.5 text-xs"
    >
      <Download size={13} />
      Export Report
    </Button>
  )
}