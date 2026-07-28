# VertexIQ — Project Memory

> Permanent institutional memory for the VertexIQ project. Every entry reflects what was actually built, committed, and deployed. This document is the single source of truth for project history, current state, and outstanding work.
>
> Last updated: Sprint 10C (July 2026)

---

# Project Timeline

| Date Range | Sprint | Summary |
|---|---|---|
| Project start | Sprint 1 | Planning, SRS, architecture documentation |
| After Sprint 1 | Sprint 2 | Landing page, public UI foundation |
| After Sprint 2 | Sprint 3 | Dashboard, sidebar, navbar, dark mode |
| After Sprint 3 | Sprint 4 | CSV upload with client-side processing |
| — | Sprint 5 | No dedicated commit (scope merged into Sprint 6) |
| After Sprint 4 | Sprint 6 | Complete rule-based intelligence engine |
| After Sprint 6 | Sprint 7 | Backend API, MongoDB, frontend–backend integration |
| After Sprint 7 | Sprint 8 | Dataset history, multi-dataset selection |
| After Sprint 8 | Sprint 9 | Workspace persistence, deployment readiness |
| After Sprint 9 | Sprint 10A | Trend analysis, opportunity/risk detection, AI insight engine |
| After Sprint 10A | Sprint 10B | BI score, executive insights, business recommendations |
| After Sprint 10B | Sprint 10C | CSV validation, error handling, markdown report export (partial) |

Total git commits: **17** (linear history on `main`, no branches)

---

# Sprint History

---

## Sprint 1

**Commit:** `67673c1` — `docs: initialize Aura AI planning and architecture`

**Goal:** Establish project foundation — planning documents, product vision, software requirements specification, and system architecture.

**Completed Features:**
- Created project repository structure
- Created documentation scaffolding in `docs/` directory
- Established initial folder layout

**Major Files Added:**
- `docs/planning/PRODUCT_VISION.md`
- `docs/planning/SRS.md`
- `docs/planning/PROJECT_MEMORY.md`
- `docs/planning/CHANGELOG.md`
- `docs/planning/CURRENT_STATUS.md`
- `docs/planning/TODO.md`
- `docs/architecture/SYSTEM_ARCHITECTURE.md`
- `README.md`
- `LICENSE` (MIT)

**Major Architectural Decisions:**
- Project started under the name "Aura AI Growth OS" (later renamed to VertexIQ)
- Chose MIT license
- Planned for React frontend, initially considered FastAPI + PostgreSQL backend (later changed)

**Current state of Sprint 1 deliverables:** All planning documents are now empty (0 bytes). Content was either never written or has since been cleared. The README still contains Sprint 1 content with the old name and wrong tech stack.

---

## Sprint 2

**Commit:** `5022c81` — `feat(frontend): build Aura AI landing page and MVP foundation`

**Goal:** Build the public-facing landing page and establish the frontend foundation — Vite, React, Tailwind CSS, design system, routing.

**Completed Features:**
- Landing page with hero section, animated metrics, dashboard preview, feature cards, testimonials, CTA, footer
- Public layout (minimal header, no sidebar)
- Login page (form with validation, no real auth — navigates directly to `/app`)
- Design system: CSS custom properties for colors, dark mode support
- Framer Motion animations (fade-up, scroll-triggered, hover effects)
- React Router setup with public and protected route groups

**Major Files Added:**
- `src/pages/LandingPage.jsx`
- `src/pages/LoginPage.jsx`
- `src/layouts/PublicLayout.jsx`
- `src/components/landing/AnimatedCounter.jsx`
- `src/components/landing/DashboardPreview.jsx`
- `src/components/landing/Footer.jsx`
- `src/components/landing/TestimonialCard.jsx`
- `src/data/landingData.js`
- `src/styles/index.css` (design tokens)
- `src/contexts/ThemeContext.jsx`
- `vite.config.js`
- `index.html`
- Root `package.json`

**Major Architectural Decisions:**
- Chose Vite 8 as build tool
- Chose React 19 with JSX (not TypeScript)
- Chose Tailwind CSS v4 with native Vite plugin (no PostCSS config needed)
- Established `@/` import alias for `src/` directory
- CSS custom properties for design tokens instead of Tailwind theme extension
- Dark mode via `.dark` class on `<html>` element
- All landing page content extracted to `data/landingData.js` (data-driven, not inline)

---

## Sprint 3

**Commit:** `c7dc54b` — `feat(dashboard): build VertexIQ AI business dashboard`

**Goal:** Build the main application shell — dashboard page, sidebar navigation, top navbar, dark mode toggle, and reusable UI components.

**Completed Features:**
- Dashboard page with: Business Health Score card, KPI stat cards, sales forecast chart, AI Decision Center preview, top products list, top customers list, quick actions, alerts, risks, opportunities
- Sidebar with icon navigation (desktop persistent, mobile drawer)
- Navbar with page title, decorative search bar, notification bell, theme toggle, avatar
- Protected layout (sidebar + navbar + content)
- Reusable UI components: Card, Button, Badge, StatCard, PulseDot
- ForecastChart (Recharts area chart)
- DecisionFeedItem (expandable card with reasoning)
- PlaceholderPage (shared stub for unbuilt routes)
- Navigation constants (`nav.js`) as single source of truth

**Major Files Added:**
- `src/pages/DashboardPage.jsx`
- `src/pages/DecisionCenterPage.jsx`
- `src/pages/PlaceholderPage.jsx`
- `src/layouts/Sidebar.jsx`
- `src/layouts/Navbar.jsx`
- `src/layouts/ProtectedLayout.jsx`
- `src/components/ui/Card.jsx`
- `src/components/ui/Button.jsx`
- `src/components/ui/Badge.jsx`
- `src/components/ui/StatCard.jsx`
- `src/components/ui/PulseDot.jsx`
- `src/components/charts/ForecastChart.jsx`
- `src/components/dashboard/DecisionFeedItem.jsx`
- `src/constants/nav.js`
- `src/data/dashboardData.js`
- `src/data/decisionData.js`
- `src/App.jsx`
- `src/main.jsx`

**Major Architectural Decisions:**
- Single `NAV_ITEMS` array drives sidebar, mobile nav, and route matching — adding a page means one entry in `nav.js`
- Protected routes nested under `/app/*`, public routes at `/` and `/login`
- Dashboard data initially hardcoded in data files (later replaced by backend)
- Decision Center data hardcoded in `decisionData.js` (still hardcoded as of Sprint 10C)
- Search bar and notification bell are decorative only (never implemented)
- Chose Recharts for charting

---

## Sprint 4

**Commit:** `eac2f7f` — `feat: CSV upload and live dashboard integration`

**Goal:** Enable CSV file upload with client-side parsing and live dashboard update.

**Completed Features:**
- CSV file upload UI in Settings page
- Client-side CSV parsing using PapaParse
- Column validation (requires: `customer_name`, `product_name`, `order_value`, `order_date`)
- Preview table showing first 10 rows before confirmation
- Dashboard updates live after upload (client-side computation)

**Major Files Added:**
- `src/pages/SettingsPage.jsx` (initial version)
- `src/utils/csvParser.js`

**Major Architectural Decisions:**
- PapaParse for CSV parsing (runs client-side, not server-side)
- Required columns: `customer_name`, `product_name`, `order_value`, `order_date` — this schema is used everywhere
- Preview-then-confirm UX pattern (user sees data before committing)
- Client-side computation at this stage (later moved to backend in Sprint 7)

---

## Sprint 5

**No dedicated commit.** Sprint 5's scope was merged into Sprint 6.

---

## Sprint 6

**Commit:** `7681ca0` — `feat(ai): complete Sprint 6 intelligence engine`

**Goal:** Build the complete rule-based business intelligence engine — all computation modules that turn raw CSV rows into actionable insights.

**Completed Features:**
- Metrics computation (revenue, customers, orders, top products, top customers, monthly trend, forecast, demand spikes, repeat purchase rate)
- Churn prediction (rule-based: <30 days = Low, 30–60 = Medium, 60+ = High risk)
- Business Health Score (6-component weighted composite, 0–100)
- Smart alerts generation (churn, revenue decline/spike, demand spikes, concentration risk)
- Opportunity detection (growing products, returning customers, upsell candidates)
- Product recommendations (popularity-gap algorithm per customer)
- Insight derivation (highest revenue month, fastest growing customer, most valuable customer, avg order value)
- Executive summary composition (plain-English prose from all computed signals)
- Intelligence engine orchestrator (single entry point that calls all modules)
- Business Health page with score, breakdown, explanation, and trend chart
- Churn Prediction page with risk table
- Product Recommendation page with per-customer cards

**Major Files Added:**
- `src/services/metricsService.js`
- `src/services/churnService.js`
- `src/services/healthScoreService.js`
- `src/services/alertsService.js`
- `src/services/recommendationService.js`
- `src/services/insightService.js`
- `src/services/executiveSummaryService.js`
- `src/services/intelligenceEngine.js`
- `src/utils/dateUtils.js`
- `src/utils/format.js`
- `src/pages/BusinessHealthPage.jsx`
- `src/pages/ChurnPredictionPage.jsx`
- `src/pages/ProductRecommendationPage.jsx`
- `src/components/charts/HealthTrendChart.jsx`
- `src/data/businessHealthData.js`

**Major Architectural Decisions:**
- All intelligence is rule-based — no ML, no LLM
- Every module is a pure function (same input → same output) — easy to test, easy to swap for ML later
- Intelligence engine is a single orchestration point (`computeIntelligence(rows)`) — all modules are independently swappable
- Health score weights are explicit and documented: Revenue Growth 30%, Customer Growth 15%, Inactivity 20%, Repeat Rate 15%, Concentration Risk 10%, Product Dependency 10%
- Churn thresholds are hardcoded (30/60 days) in `churnService.js`
- Profit is assumed at 32% of revenue (hardcoded, not from data)
- Naïve linear forecast: extrapolates last two months' trend forward 2 months
- Demand spike threshold: ≥30% month-over-month unit growth

---

## Sprint 7

**Commits:**
- `67e5cc2` — `feat(api): integrate frontend with backend services`
- `9072c7b` — `feat(database): add MongoDB persistence for datasets and insights`
- `8f2dcee` — `fix: add backend package files for Render deployment`
- `16b7a01` — `fix: add frontend package files for Vercel deployment`
- `e779082` — `fix: add frontend package files and Vercel routing`

**Goal:** Build the Express + MongoDB backend, create the REST API layer, persist intelligence snapshots, and integrate the frontend with the backend.

**Completed Features:**
- Express server with CORS, JSON body parsing, request logging, centralized error handling
- MongoDB connection via Mongoose
- 14 REST API endpoints (see PROJECT_CONTEXT.md §5.2 for full list)
- 6 Mongoose models (Dataset, DashboardMetrics, BusinessHealthSnapshot, BusinessInsight, Alert, Recommendation)
- Intelligence persistence service (compute once on upload → upsert all snapshots)
- Data service (read-side: retrieve persisted snapshots or fall back to demo)
- Frontend API client (Axios with response interceptor)
- `useBackendResource` hook (API call → fallback → loading/error/retry states)
- `DataContext` (tracks `dataVersion`, provides upload/clear actions)
- Offline fallback (`localFallback.js`) — runs intelligence engine client-side on demo data when backend is unreachable
- AsyncState components (LoadingState, ErrorState, EmptyState, FallbackBanner)
- Settings page rewritten for backend integration (POST /api/upload, DELETE /api/upload)
- All live pages (Dashboard, Business Health, Product Recommendation) connected to backend
- Deployment configs: `vercel.json` (SPA rewrite), separate `package.json` files for frontend and backend

**Major Files Added:**
- `backend/server.js`
- `backend/package.json`
- `backend/config/db.js`
- `backend/config/workspace.js`
- All 9 controllers in `backend/controllers/`
- All 10 route files in `backend/routes/`
- All 8 models in `backend/models/` (including Order.js and UploadBatch.js which are now dead)
- All 11 services in `backend/services/`
- All 4 utils in `backend/utils/`
- `backend/middleware/errorHandler.js`
- `backend/middleware/requestLogger.js`
- `backend/middleware/validateRequest.js`
- `backend/data/demoOrders.js`
- `backend/data/staticContent.js`
- `src/services/apiClient.js`
- `src/services/localFallback.js`
- `src/hooks/useBackendResource.js`
- `src/hooks/useAppData.js`
- `src/contexts/DataContext.jsx`
- `src/components/ui/AsyncState.jsx`
- `vercel.json`
- `.env.example`

**Major Architectural Decisions:**
- Chose Express over FastAPI (original plan was FastAPI + PostgreSQL)
- Chose MongoDB + Mongoose over PostgreSQL
- Compute-once-read-many pattern: intelligence computed at upload time, stored as snapshots, every GET reads a snapshot
- Demo fallback: when no dataset is uploaded, backend computes intelligence from hardcoded `demoOrders` in-memory (never persisted)
- Frontend offline fallback: `useBackendResource` catches fetch errors and falls back to `localFallback.js` which runs the same intelligence engine client-side
- All models scoped by `workspaceId` for future multi-tenancy, but currently hardcoded to `'demo-workspace'`
- Order.js and UploadBatch.js models created in this sprint (later superseded by Dataset.js in Sprint 8 — now dead code)
- Response contract: `{ success: true, data: {...} }` or `{ success: false, error: "..." }`
- Axios interceptor unwraps `success`/`data` so callers only see the data object
- CSV parsing stays client-side (PapaParse) — backend receives parsed rows as JSON

---

## Sprint 8

**Commit:** `07888d9` — `feat(dataset): add persistent dataset history and selection`

**Goal:** Support multiple uploaded datasets with history, selection, and deletion. Replace the Sprint 7 Order/UploadBatch models with a unified Dataset model.

**Completed Features:**
- Dataset model with embedded raw rows, upload metadata, and `isActive` flag
- Dataset CRUD service (create, list, get by ID, delete, select)
- Dataset history UI in Settings page (list all uploads, select any, delete any)
- "Select" action: marks a dataset as active and regenerates all intelligence snapshots from it
- "Delete" action: removes dataset, clears intelligence if it was the active one
- Multiple indexes on Dataset collection for query performance

**Major Files Added:**
- `backend/models/Dataset.js`
- `backend/services/datasetService.js`
- `backend/controllers/datasetsController.js`
- `backend/routes/datasetsRoutes.js`
- `src/components/settings/DatasetHistory.jsx`
- `src/services/apiClient.js` updated with dataset methods

**Major Architectural Decisions:**
- Replaced Order + UploadBatch with single Dataset model (rows embedded as subdocuments, not in separate collection)
- Only one dataset per workspace can be `isActive` at a time
- Selecting a dataset re-runs the full intelligence pipeline (same `generateAndPersistIntelligence()` used on upload)
- Order.js and UploadBatch.js kept in the models directory but no longer imported (dead code)
- `fileName` denormalized onto every snapshot document to avoid extra Dataset lookups on reads

---

## Sprint 9

**Commit:** `de9594e` — `Sprint 9 — Workspace persistence and deployment readiness`

**Goal:** Add workspace state endpoint and finalize deployment configuration.

**Completed Features:**
- Workspace controller with `GET /api/workspace/current` endpoint
- Returns active dataset ID, workspace ID, demo/real status, and filename
- CORS configuration supports comma-separated origin list via `CORS_ORIGIN` env var
- Backend `.env.example` with all required variables

**Major Files Added:**
- `backend/controllers/workspaceController.js`
- `backend/routes/workspaceRoutes.js`
- `backend/.env.example`

**Major Architectural Decisions:**
- Workspace state is derived from MongoDB (Dataset.isActive), not from client-side state — browser refresh always shows correct data
- CORS origin list is environment-configurable for production (Vercel URLs) vs. development (localhost)

---

## Sprint 10A

**Commit:** `e4a9d56` — `feat(ai): add trend analysis, risk detection and AI insight engine`

**Goal:** Build a richer, client-side intelligence layer on top of the Sprint 6 backend engine — trend analysis, opportunity scoring, risk detection, and a unified AI Insight Engine.

**Completed Features:**
- Trend Analyzer: multi-metric trend analysis (revenue, orders, customers, products) with direction, percentage, and confidence level
- Opportunity Engine: scored opportunity detection with product momentum, demand spike, upsell, and cross-sell signals
- Risk Analyzer: multi-type risk detection (revenue decline, customer concentration, churn risk, product dependency)
- AI Insight Engine orchestrator: composes all above into a single structured output with headline, summary, highlights, and recommendations
- Offline fallback for AI insights (`getLocalAIInsights()`)
- Executive Summary Card on Dashboard (displays AI-generated headline, summary, highlights)

**Major Files Added:**
- `src/services/trendAnalyzer.js`
- `src/services/opportunityEngine.js`
- `src/services/riskAnalyzer.js`
- `src/services/aiInsightEngine.js`
- `src/components/dashboard/ExecutiveSummaryCard.jsx`

**Major Architectural Decisions:**
- This intelligence layer runs entirely client-side (in the browser), not on the backend
- It fetches raw dataset rows from the backend via `GET /api/workspace/current` + `GET /api/datasets/:id`, then computes locally
- Designed to share precomputed values (metrics, momentum, trends) across modules to avoid redundant computation
- Every string in the output is dynamically generated from data — nothing is hardcoded text
- `fetchAndGenerateAIInsights()` is the live-data path; `getLocalAIInsights()` is the offline fallback

---

## Sprint 10B

**Commit:** `5de741c` — `feat(bi): implement Sprint 10B business intelligence layer`

**Goal:** Add Business Intelligence Score, structured executive insights, business-strategy recommendations, KPI period comparison, and new dashboard panels.

**Completed Features:**
- Business Intelligence Score: 7-dimension weighted score (0–100) covering Revenue Growth, Customer Growth, Customer Retention, Product Performance, Revenue Stability, Risk, Operational Health
- Executive Insight Engine: structured sections (overview, key wins, key risks, growth opportunities, executive recommendation, next steps)
- Business Recommendation Engine: strategy-level recommendations from risks/opportunities/trends (distinct from Sprint 6's per-customer product recommendations)
- AI Confidence computation: based on data volume and trend consistency
- KPI Comparison: current vs. previous period for revenue, orders, customers, products
- KPI Comparison Cards on Dashboard (4 cards showing current, previous, percentage change)
- Opportunity Panel on Dashboard (scored opportunity list with metrics context)
- Risk Panel on Dashboard (risk severity list)

**Major Files Added:**
- `src/services/businessIntelligenceScore.js`
- `src/services/executiveInsightEngine.js`
- `src/services/businessRecommendationEngine.js`
- `src/utils/aiConfidence.js`
- `src/utils/comparePeriods.js`
- `src/components/dashboard/KpiComparisonCard.jsx`
- `src/components/dashboard/OpportunityPanel.jsx`
- `src/components/dashboard/RiskPanel.jsx`

**Major Architectural Decisions:**
- BI Score maps 7 raw dimensions into 5 output sub-scores + overall (documented mapping in `businessIntelligenceScore.js`)
- Operational Health uses order-volume trend as proxy since CSV has no inventory/fulfillment data (documented assumption)
- Revenue Stability computed via coefficient-of-variation (low volatility = high stability)
- Risk score deducts penalties by severity: Critical 30, High 20, Medium 10, Low 5
- All new modules take precomputed data as input — no module re-derives what another already computed
- All Sprint 10B additions are additive to the `generateAIInsights()` return object — nothing from Sprint 10A was changed

---

## Sprint 10C (Current — Partially Complete)

**Commits:**
- `565a62d` — `feat(csv): improve CSV validation and empty file detection`
- `3ce4609` — `feat(api): improve API error handling`
- `e287830` — `feat(report): add executive markdown report export`

**Goal:** Improve data quality validation, API robustness, and add executive report export.

**Completed Features:**
- CSV validation: detects empty files (no data rows), provides clear error messages for missing required columns
- API error handling: distinguishes validation errors (400), not-found (404), and server errors (500) with human-readable messages
- Markdown report export pipeline:
  - `reportData.js`: shapes AI insight data into a source-agnostic report object
  - `markdownExporter.js`: renders report as Markdown (BI score table, executive summary, KPI comparison, opportunities, risks, recommendations) and triggers browser download
  - `reportExportService.js`: re-export wrapper for stable import path
  - `ExportReportButton.jsx`: download trigger on Dashboard page

**Major Files Added:**
- `src/services/report/reportData.js`
- `src/services/report/markdownExporter.js`
- `src/services/reportExportService.js`
- `src/components/dashboard/ExportReportButton.jsx`

**Major Architectural Decisions:**
- Report data shaping is separated from rendering so future exporters (PDF) can reuse `buildReportData()` without touching the Markdown exporter
- Export is client-side only (Blob → object URL → download). No server-side report generation or storage.
- Report filename: `vertexiq-executive-report.md`

**What was completed in Sprint 10C cleanup:**
1. ~~Branding cleanup~~ — ✅ All 19 "Aura AI" references renamed to "VertexIQ"
2. ~~README rewrite~~ — ✅ Professional README with correct name, tech stack, setup instructions
3. ~~Nav status labels~~ — ✅ Churn, Recommendations, Settings marked `'live'`
4. ~~Dead code removal~~ — ✅ `Order.js` and `UploadBatch.js` deleted
5. ~~Lint warnings~~ — ✅ All actionable lint warnings resolved
6. ~~Documentation~~ — ✅ All 5 docs populated
7. ~~Dashboard UX polish~~ — ✅ Loading skeletons, empty states, chart tooltips

**What remains for future sprints:**
1. PDF report export — code scaffolds for `pdfExporter.js` but it does not exist
2. Reports page — `/app/reports` still renders PlaceholderPage

---

# Current Project Status

---

## Completed Features

### Backend Features
- Express REST API with 14 endpoints
- MongoDB persistence with 6 active Mongoose models
- Centralized error handling (AppError class, async handler, error middleware)
- Request logging middleware
- Request validation middleware
- CORS with configurable origin list
- Compute-once-read-many intelligence pipeline
- Demo data fallback (in-memory computation from hardcoded demo orders)
- Dataset CRUD with history and selection
- Workspace state endpoint

### Frontend Features
- Landing page with animated metrics, dashboard preview, feature cards, testimonials, footer
- Login page with form validation (no real auth)
- Dashboard with: health score, KPIs, forecast chart, decision feed, top products, top customers, quick actions, alerts, risks, opportunities, executive summary card, KPI comparison cards, opportunity panel, risk panel, export button
- Business Health page with score, breakdown, explanation, trend chart
- Churn Prediction page with risk summary cards and customer risk table
- Product Recommendation page with per-customer recommendation cards
- Decision Center page with filterable decision feed
- Settings page with CSV upload, preview, confirm, clear, dataset history
- Dark/light mode with persistence
- Responsive layout (desktop sidebar, mobile drawer)
- Offline fallback for all data-driven pages
- Loading, error, empty, and fallback UI states
- Markdown executive report export

### Database Features
- Dataset collection with embedded rows, metadata, isActive flag, compound indexes
- DashboardMetrics collection (one per workspace, upserted on upload)
- BusinessHealthSnapshot collection (one per workspace)
- BusinessInsight collection (one per workspace)
- Alert collection (one per workspace)
- Recommendation collection (one per workspace)
- All collections scoped by `workspaceId` for future multi-tenancy

### AI / Business Intelligence Features
- **Backend intelligence engine (Sprint 6):** metrics, churn, health score, alerts, opportunities, recommendations, insights, executive summary — runs on upload, persisted to MongoDB
- **Frontend intelligence engine (Sprint 10A):** trend analysis, opportunity scoring, risk detection — runs client-side on fetched rows
- **Frontend BI layer (Sprint 10B):** BI score, executive insights, strategy recommendations, KPI comparison, confidence computation — runs client-side
- **Report export (Sprint 10C):** Markdown format, covers all BI outputs

### Deployment Status
- Frontend configured for Vercel (SPA rewrite in `vercel.json`)
- Backend configured for Render (Node.js service)
- Environment variables documented in `.env.example` files
- CORS supports comma-separated production + preview URLs

---

## Known Remaining Tasks

### Completed in Sprint 10C Cleanup
1. ~~Rename all 19 "Aura AI" references to "VertexIQ"~~ ✅
2. ~~Rewrite README.md~~ ✅
3. ~~Delete dead models: `Order.js`, `UploadBatch.js`~~ ✅
4. ~~Update `nav.js` status to `'live'` for Churn, Recommendations, Settings~~ ✅
5. ~~Populate documentation files~~ ✅
6. ~~Dashboard UX polish~~ ✅
7. ~~Fix lint warnings~~ ✅
8. ~~Regenerate `package-lock.json`~~ ✅

### Remaining (Future Sprints)
9. Connect Decision Center to computed intelligence (currently hardcoded)
10. Create `/api/churn` endpoint (Churn page currently uses demo data only)
11. Build Reports page (export button exists on Dashboard but `/app/reports` is a stub)
12. Move Sprint 10A/10B intelligence to backend (currently runs client-side)
13. Add PDF report export
14. Add authentication (JWT)
15. Add unit tests for intelligence services
16. Add rate limiting and input size validation
17. Make hardcoded assumptions configurable (profit margin, churn thresholds, health weights)
18. Implement search and notification functionality (currently decorative)
19. Add CI/CD pipeline

### Optional Improvements
20. Build Customer Analytics, Sales Forecast, Review Sentiment, Profile pages
21. Add health score historical snapshots
22. Real-time updates (WebSocket/SSE)
23. Localization support (currency, locale)
24. Performance optimization for large datasets

---

## Technical Debt

| Item | Location | Description |
|---|---|---|
| Duplicated intelligence | `src/services/` mirrors `backend/services/` | 7 service files duplicated for offline fallback |
| Duplicated demo data | `src/data/demoOrders.js` and `backend/data/demoOrders.js` | Same data in two locations |
| Duplicated date utils | `src/utils/dateUtils.js` and `backend/utils/dateUtils.js` | Same functions in two locations |
| Client-side computation | `src/services/aiInsightEngine.js` and Sprint 10A/10B modules | Advanced intelligence runs in browser, fetches raw rows over network |
| Hardcoded profit margin | `intelligencePersistenceService.js:72`, `localFallback.js:19` | `0.32` (32%) not configurable |
| Hardcoded churn thresholds | `backend/services/churnService.js:7-9` | 30/60 days not configurable |
| Hardcoded health weights | `backend/services/healthScoreService.js:4-11` | 6 weights not configurable |
| Hardcoded currency | `backend/services/alertsService.js` | Uses `₹` (INR) in alert text |
| Decorative UI elements | `Navbar.jsx` search bar and notification bell | Visible but non-functional |
| Static decision data | `src/data/decisionData.js` | Decision Center reads hardcoded data, not computed intelligence |
| Static health trend | `src/data/businessHealthData.js` | Health trend chart uses illustrative data, not historical snapshots |
| No auth | Entire app | Login page navigates directly, no JWT, no sessions |
| No tests | Entire app | Zero unit, integration, or E2E tests |
| No CI/CD | Repository | No GitHub Actions or pipeline configuration |
| No rate limiting | Backend | No protection against abuse or oversized uploads |

---

## Future Roadmap

Priority order:

1. **Sprint 11A (Data Integrity):** Decision Center + Churn Prediction backend integration
2. **Sprint 11B (Reports):** Reports page + PDF export
3. **Sprint 11C (Backend Hardening):** Move client-side intelligence to backend, rate limiting, configurable assumptions
4. **Sprint 12A (Auth & Testing):** JWT authentication, unit tests, CI/CD
5. **Sprint 12B (Polish):** Search, notifications, Customer Analytics page, Sales Forecast page, health score history

---

## Current Branding Status

The project was renamed from "Aura AI Growth OS" to **VertexIQ**. All branding has been updated across the entire codebase (completed in Sprint 10C cleanup). The `ThemeContext` localStorage key was migrated from `aura-theme` to `vertexiq-theme` with transparent backward compatibility.

