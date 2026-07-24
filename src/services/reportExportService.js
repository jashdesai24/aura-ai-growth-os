// src/services/reportExportService.js
// Thin re-export wrapper (Sprint 10C, Part 1). Keeps the public import path
// (@/services/reportExportService) stable for consumers like
// ExportReportButton.jsx while the actual implementation lives in
// report/reportData.js (data shaping) and report/markdownExporter.js
// (rendering + download) — split out so a future PDF exporter can add a
// sibling report/pdfExporter.js without touching this file or reportData.js.
export { buildReportData } from './report/reportData'
export { downloadMarkdownReport } from './report/markdownExporter'