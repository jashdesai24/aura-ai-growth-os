# VertexIQ — Sprint History

> Concise changelog of every sprint from inception to current state. For detailed feature specifications, see [PROJECT_MEMORY.md](PROJECT_MEMORY.md). For architecture details, see [SYSTEM_OVERVIEW.md](SYSTEM_OVERVIEW.md).

---

## Sprint 1 — Project Planning & Architecture

**Goal:** Define the product vision, SRS, architecture, and development roadmap.

**Completed:**
- Product vision document
- Software Requirements Specification (SRS)
- System architecture design
- Development roadmap and sprint plan
- Repository initialization

**Key Decision:** Chose React + Node.js + MongoDB stack over the originally planned FastAPI + PostgreSQL.

---

## Sprint 2 — Landing Page & MVP Foundation

**Goal:** Build the public-facing landing page and establish the frontend foundation.

**Completed:**
- Vite 8 + React 19 + Tailwind CSS v4 project scaffold
- Landing page with hero section, animated counters, feature grid, testimonials, and footer
- Dark/light theme support with system preference detection
- Public layout with responsive header
- Login page (visual — no auth backend)

**Key Files Added:** `LandingPage.jsx`, `PublicLayout.jsx`, `ThemeContext.jsx`, `AnimatedCounter.jsx`

---

## Sprint 3 — Dashboard MVP

**Goal:** Build the core dashboard with KPI cards, charts, and navigation.

**Completed:**
- Protected app layout with collapsible sidebar and top navbar
- Dashboard page with 4 KPI StatCards, Sales Forecast AreaChart, Top Products/Customers lists, Quick Actions, Recent Alerts, Upcoming Risks, Business Opportunities
- Sidebar with navigation items and status badges (`live` vs `placeholder`)
- Route tree with `PublicLayout` and `ProtectedLayout`
- Responsive mobile menu

**Key Files Added:** `DashboardPage.jsx`, `Sidebar.jsx`, `Navbar.jsx`, `ProtectedLayout.jsx`, `ForecastChart.jsx`, `StatCard.jsx`, `Card.jsx`

---

## Sprint 4 — CSV Upload & Data Management

**Goal:** Allow users to upload CSV files and preview data before processing.

**Completed:**
- CSV file parsing with PapaParse (client-side)
- Column validation (`customer_name`, `product_name`, `order_value`, `order_date`)
- Row preview table (first 10 rows)
- Upload confirmation flow
- DataContext for global upload state management

**Key Files Added:** `SettingsPage.jsx`, `DataContext.jsx`, `csvParser.js`

---

## Sprint 5 — Intelligence Engine (Client-Side)

**Goal:** Build the rule-based business intelligence computation pipeline.

**Completed:**
- `metricsService.js` — Revenue, orders, customers, products, growth rates, forecasts
- `churnService.js` — Per-customer churn risk classification (Low/Medium/High)
- `healthScoreService.js` — 6-component weighted health score (0–100)
- `alertsService.js` — Smart alerts with priority levels
- `recommendationService.js` — Popularity-gap product recommendations
- `insightService.js` — Key business insight extraction
- `executiveSummaryService.js` — Natural language executive summary
- `intelligenceEngine.js` — Orchestrator combining all 7 services

**Key Decision:** Compute-once pattern — all intelligence is derived from raw rows in a single pass.

---

## Sprint 6 — Business Intelligence Pages

**Goal:** Build the Business Health, Churn Prediction, Product Recommendation, and Decision Center pages.

**Completed:**
- Business Health page with score, component breakdown, explanations, and trend chart
- Churn Prediction page with customer risk table and summary cards
- Product Recommendation page with per-customer recommendation cards
- Decision Center page with filterable, priority-sorted decision feed
- Badge component for severity/priority indicators

**Key Files Added:** `BusinessHealthPage.jsx`, `ChurnPredictionPage.jsx`, `ProductRecommendationPage.jsx`, `DecisionCenterPage.jsx`, `HealthTrendChart.jsx`

---

## Sprint 7 — Express Backend & MongoDB Integration

**Goal:** Create the server-side API layer and persist intelligence to MongoDB.

**Completed:**
- Express server with CORS, JSON parsing, request logging
- MongoDB connection via Mongoose
- 6 Mongoose schemas: `Dataset`, `DashboardMetrics`, `BusinessHealthSnapshot`, `BusinessInsight`, `Alert`, `Recommendation`
- Intelligence persistence service (upsert snapshots on upload)
- 14 REST API endpoints across 9 route groups
- Centralized error handling with `AppError` + `asyncHandler`
- Demo data fallback (in-memory computation when no dataset is active)

**Key Decision:** Compute-once, read-many architecture — intelligence is computed and persisted on upload, all subsequent reads are instant snapshot lookups.

**Key Files Added:** `server.js`, `intelligencePersistenceService.js`, `dataService.js`, `datasetService.js`, all controllers and route files

---

## Sprint 8 — Dataset Management & Frontend-Backend Integration

**Goal:** Connect the frontend to the backend API and support multi-dataset management.

**Completed:**
- Axios API client with response interceptor and error wrapping
- `useBackendResource` hook (API call → fallback → loading/error/retry states)
- Dataset CRUD: list, select, delete datasets
- Dataset History UI component in Settings page
- `dataVersion` reactivity pattern (all pages refetch when data changes)
- Workspace scoping for all backend queries
- Replaced legacy `Order`/`UploadBatch` models with single `Dataset` model

**Key Decision:** `dataVersion` integer in DataContext, bumped on every data mutation. Every page's `useBackendResource` hook includes `[dataVersion]` in its dependency array.

**Key Files Added:** `apiClient.js`, `useBackendResource.js`, `DatasetHistory.jsx`, `localFallback.js`

---

## Sprint 9 — Offline Fallback & Error Handling

**Goal:** Ensure the app works gracefully when the backend is unreachable.

**Completed:**
- `localFallback.js` — Client-side computation fallback for every data page
- `FallbackBanner` — Non-intrusive "backend unreachable" notification
- `LoadingState`, `ErrorState`, `EmptyState` components
- Async state components for consistent loading/error/empty UX
- Demo data banner with link to Settings for CSV upload

**Key Decision:** Every page works offline using demo data. Backend outage degrades gracefully instead of breaking the app.

---

## Sprint 10A — AI Insight Engine (Client-Side Advanced)

**Goal:** Build a rich, multi-metric trend analysis engine that runs in the browser.

**Completed:**
- `trendAnalyzer.js` — Revenue, orders, customer growth, product variety trend analysis with direction, percentage, and confidence
- `opportunityEngine.js` — Scored opportunity detection (product momentum, demand spikes, cross-sell, upsell)
- `riskAnalyzer.js` — Multi-type risk detection (revenue decline, customer concentration, churn, product dependency)
- `aiInsightEngine.js` — Orchestrator that composes headline, summary, highlights, recommendations from computed trends
- `ExecutiveSummaryCard` — Dashboard card with structured sections
- Live data fetching: workspace lookup → dataset fetch → client-side computation

**Key Files Added:** `trendAnalyzer.js`, `opportunityEngine.js`, `riskAnalyzer.js`, `aiInsightEngine.js`, `ExecutiveSummaryCard.jsx`

---

## Sprint 10B — BI Score, Executive Insights, Report Export & Dashboard Panels

**Goal:** Compute a composite BI score, generate structured executive insights, and enable report export.

**Completed:**
- `businessIntelligenceScore.js` — 7-dimension weighted BI score (0–100)
- `executiveInsightEngine.js` — Structured executive insights (overview, key wins, key risks, growth opportunities, recommendation, next steps)
- `businessRecommendationEngine.js` — Strategy recommendations with priority, category, impact
- `comparePeriods.js` — Current vs. previous period comparison for 4 KPIs
- `KpiComparisonCard` — Period comparison cards on Dashboard
- `OpportunityPanel` — Scored opportunity display with icons and context
- `RiskPanel` — Risk severity breakdown with counts and badges
- Markdown report export pipeline (`reportData.js` → `markdownExporter.js`)
- `ExportReportButton` — One-click download of executive report

**Key Files Added:** `businessIntelligenceScore.js`, `executiveInsightEngine.js`, `businessRecommendationEngine.js`, `comparePeriods.js`, `KpiComparisonCard.jsx`, `OpportunityPanel.jsx`, `RiskPanel.jsx`, `reportData.js`, `markdownExporter.js`, `ExportReportButton.jsx`

---

## Sprint 10C — CSV Validation, Error Handling, Report Export & Cleanup

**Goal:** Harden the upload pipeline, improve error handling, and complete all remaining cleanup for a recruiter-quality release.

**Completed:**
- Enhanced CSV validation with clear error messages for missing columns and empty files
- Backend error handling improvements (Mongoose validation, cast errors, structured error responses)
- Markdown report export with BI score table, executive summary, KPI comparisons, opportunities, risks, recommendations
- **Branding:** All 19 "Aura AI" references renamed to "VertexIQ" across 11 files
- **README:** Complete professional rewrite with correct name, tech stack, architecture, and setup instructions
- **Nav labels:** Churn Prediction, Product Recommendation, Settings status changed from `'placeholder'` to `'live'`
- **Dead code:** Removed `Order.js` and `UploadBatch.js` (zero-import legacy models)
- **Lint:** All actionable lint warnings resolved (0 errors, 2 informational warnings remaining)
- **package-lock.json:** Regenerated to reflect updated package name
- **Documentation:** Created `PROJECT_CONTEXT.md`, `PROJECT_MEMORY.md`, `AI_DEVELOPER_GUIDE.md`, `SYSTEM_OVERVIEW.md`, `SPRINT_HISTORY.md`
- **Dashboard UX:** Loading skeletons, empty states for all list sections, card polish, chart tooltip upgrades, axis spacing improvements
- **Theme migration:** localStorage key migrated from `aura-theme` to `vertexiq-theme` with transparent backward compatibility

**Key Decision:** Repository cleanup was prioritized by recruiter-visibility impact: branding → README → UI polish → code cleanup → documentation.

---

## Current Status

**Sprint 10C is complete.** The project is in a release-candidate state suitable for a recruiter-quality GitHub portfolio.

### What ships today
- Full-stack BI platform (React + Express + MongoDB)
- 14 REST API endpoints
- 7 backend intelligence modules + 7 client-side intelligence modules
- 9 implemented pages (Dashboard, Business Health, Decision Center, Churn, Recommendations, Settings, Landing, Login + placeholder pages)
- Markdown executive report export
- Dark/light theme with persistence
- Offline fallback for all data pages
- Professional README, architecture docs, and sprint history

### What's next
- Sprint 11A: Decision Center + Churn backend integration
- Sprint 11B: Reports page + PDF export
- Sprint 11C: Backend hardening (move client intelligence server-side, rate limiting)
- Sprint 12A: Authentication + testing
- Sprint 12B: Remaining pages and polish
