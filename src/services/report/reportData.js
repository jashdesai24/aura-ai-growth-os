// src/services/report/reportData.js
// Report data shaping (Sprint 10C, Part 1). Pure — takes whatever
// aiInsightEngine returned and shapes it into a plain, source-agnostic
// report object. Kept separate from rendering (see markdownExporter.js) so a
// future PDF exporter can reuse this exact function.
export function buildReportData(data) {
  return {
    generatedAt: new Date(),
    isDemoData: data.isDemoData,
    fileName: data.fileName,
    businessIntelligenceScore: data.businessIntelligenceScore,
    executiveInsights: data.executiveInsights,
    comparisons: data.comparisons,
    opportunities: data.opportunities,
    risks: data.risks,
    recommendations: data.structuredRecommendations,
  }
}