# VertexIQ — Project Context

> This document is the permanent reference for the VertexIQ project. Every statement reflects the actual codebase as of Sprint 10C (July 2026). Nothing here is aspirational — only what is implemented and working.

---

## 1. Project Identity

**Name:** VertexIQ

**One-line description:** An AI-powered Business Intelligence platform that converts a company's raw sales CSV into executive-ready business insights.

**What VertexIQ IS:**
- A rule-based business intelligence engine
- A CSV-to-insight pipeline
- A React dashboard that renders computed metrics, scores, alerts, opportunities, risks, and recommendations
- A full-stack portfolio project (React + Express + MongoDB)

**What VertexIQ is NOT:**
- Not an LLM chatbot — no language models are used anywhere
- Not a prediction/ML platform — all intelligence is rule-based (thresholds, weighted scores, trend comparisons)
- Not an analytics dashboard template — every number is genuinely computed from uploaded data
- Not a SaaS product — single-workspace, no authentication

**Target user:** Business owners who want to understand their revenue, growth, customer behaviour, product performance, business health, risks, opportunities, and executive recommendations from their sales data.

**License:** MIT (Jash Desai, 2026)

---

## 2. Project History

This project was originally created under the name **Aura AI Growth OS**. It has since been officially renamed to **VertexIQ**. All branding references have been updated across the codebase (completed in Sprint 10C).

---

## 3. Architecture Overview

VertexIQ is a monorepo containing two independent applications:

```
┌─────────────────────────────────────────────────────────────┐
│                        FRONTEND                             │
│  React 19 · Vite 8 · Tailwind CSS v4 · Framer Motion       │
│  Deployed to: Vercel (SPA with rewrite rules)               │
│  Entry: index.html → src/main.jsx → src/App.jsx             │
└──────────────────────────┬──────────────────────────────────┘
                           │ Axios HTTP (REST)
                           │ Base URL: VITE_API_BASE_URL
                           ▼
┌─────────────────────────────────────────────────────────────┐
│                        BACKEND                              │
│  Express · Node.js · Mongoose · MongoDB                     │
│  Deployed to: Render (Node.js service)                      │
│  Entry: backend/server.js                                   │
└──────────────────────────┬──────────────────────────────────┘
                           │ Mongoose ODM
                           ▼
┌─────────────────────────────────────────────────────────────┐
│                       MONGODB                               │
│  Collections: datasets, dashboardmetrics,                   │
│  businesshealthsnapshots, businessinsights,                 │
│  alerts, recommendations                                    │
└─────────────────────────────────────────────────────────────┘
```

**Key architectural principle: Compute-once, read-many.**
When a CSV is uploaded, the backend runs the entire intelligence engine once and persists every derived artifact (metrics, health score, alerts, recommendations, insights, executive summary) as MongoDB snapshots. Every subsequent GET request reads a snapshot — it never recomputes.

---

## 4. Frontend Flow

### 4.1 Routing

The app uses `react-router-dom` v7 with two layout shells:

| Layout | Routes | Description |
|---|---|---|
| `PublicLayout` | `/`, `/login` | Minimal header, no sidebar |
| `ProtectedLayout` | `/app/*` | Sidebar + Navbar + content area |

> **Note:** There is no authentication guard. The `ProtectedLayout` name is aspirational — any visitor can navigate directly to `/app`.

### 4.2 Pages (9 total)

| Page | Route | Status | Data Source |
|---|---|---|---|
| `LandingPage` | `/` | Live | Static marketing data (`landingData.js`) |
| `LoginPage` | `/login` | Live | No auth — form navigates directly to `/app` |
| `DashboardPage` | `/app` | Live | `GET /api/dashboard` + `GET /api/alerts` + client-side AI Insight Engine |
| `BusinessHealthPage` | `/app/business-health` | Live | `GET /api/business-health` |
| `DecisionCenterPage` | `/app/decision-center` | Live (static data) | Hardcoded `decisionData.js` — not connected to backend |
| `ChurnPredictionPage` | `/app/churn` | Live (demo only) | `localFallback.getLocalChurn()` — no backend endpoint |
| `ProductRecommendationPage` | `/app/recommendations` | Live | `GET /api/recommendations` |
| `SettingsPage` | `/app/settings` | Live | `POST/DELETE /api/upload` + `GET /api/datasets` |
| `PlaceholderPage` | `/app/customers`, `/app/forecast`, `/app/sentiment`, `/app/reports`, `/app/profile` | Stub | Static "coming soon" message |

### 4.3 Data Fetching Pattern

All live pages use the same hook:

```
useBackendResource(apiCall, fallbackCompute, [dataVersion])
```

- Calls the backend API first
- If the backend is unreachable (network error, timeout), falls back to `localFallback.js` which runs the intelligence engine client-side on hardcoded `demoOrders`
- Returns `{ data, loading, error, isFallback, retry }`
- Re-fetches whenever `dataVersion` changes (bumped by `DataContext` on upload/clear/select/delete)

### 4.4 State Management

Two React contexts:

| Context | Purpose |
|---|---|
| `DataContext` | Tracks `dataVersion` (integer). Provides `uploadData()`, `clearData()`, `selectDataset()`, `removeDataset()`. No data is cached — all reads go through `useBackendResource`. |
| `ThemeContext` | Dark/light mode. Persisted to `localStorage['vertexiq-theme']`. Transparently migrates from legacy `aura-theme` key on first load. |

### 4.5 Sprint 10A/10B Client-Side Intelligence

A separate, richer intelligence layer runs entirely in the browser:

1. `fetchAndGenerateAIInsights()` calls `GET /api/workspace/current` to check if a dataset is active
2. If active, fetches the full dataset rows via `GET /api/datasets/:id`
3. Runs `generateAIInsights(rows)` locally, which orchestrates:
   - `trendAnalyzer.js` — revenue, orders, customer, product trend analysis
   - `opportunityEngine.js` — rule-based opportunity scoring
   - `riskAnalyzer.js` — risk detection (decline, concentration, churn)
   - `businessIntelligenceScore.js` — 7-dimension weighted BI score (0–100)
   - `executiveInsightEngine.js` — structured executive summary sections
   - `businessRecommendationEngine.js` — strategy-level recommendations
   - `comparePeriods.js` — current vs. previous period KPI comparison

This powers: the Executive Summary Card, KPI Comparison Cards, Opportunity Panel, Risk Panel, and the Export Report button on the Dashboard.

---

## 5. Backend Flow

### 5.1 Entry Point

`backend/server.js` — Express app with:
- CORS (configurable origin list via `CORS_ORIGIN` env var, defaults to `*`)
- JSON body parser
- Request logger middleware
- Centralized error handler (distinguishes validation, not-found, and server errors)
- All routes mounted under `/api`

### 5.2 API Endpoints (14)

| Method | Route | Controller | Purpose |
|---|---|---|---|
| GET | `/api/health` | `healthCheckController` | Server health check |
| GET | `/api/dashboard` | `dashboardController` | KPIs, forecast, top products/customers |
| GET | `/api/business-health` | `businessHealthController` | Health score + breakdown + explanation |
| GET | `/api/executive-summary` | `executiveSummaryController` | Executive summary text |
| GET | `/api/alerts` | `alertsController` | Smart alerts + opportunities + churn summary |
| GET | `/api/recommendations` | `recommendationsController` | Per-customer product recommendations |
| POST | `/api/upload` | `uploadController` | Upload CSV rows → create Dataset → generate intelligence |
| DELETE | `/api/upload` | `uploadController` | Clear active dataset → revert to demo |
| GET | `/api/upload/status` | `uploadController` | Check if using real or demo data |
| GET | `/api/datasets` | `datasetsController` | List all uploaded datasets (metadata only) |
| GET | `/api/datasets/:id` | `datasetsController` | Get full dataset including raw rows |
| DELETE | `/api/datasets/:id` | `datasetsController` | Delete a specific dataset |
| POST | `/api/datasets/:id/select` | `datasetsController` | Switch active dataset → regenerate intelligence |
| GET | `/api/workspace/current` | `workspaceController` | Current workspace state (active dataset ID) |

### 5.3 Response Contract

Every endpoint returns:
```json
{ "success": true, "data": { ... } }
```
or on error:
```json
{ "success": false, "error": "Human-readable message" }
```

### 5.4 Mongoose Models (6 active)

| Model | Collection | Purpose |
|---|---|---|
| `Dataset` | datasets | Raw CSV rows + metadata. One is `isActive` per workspace. |
| `DashboardMetrics` | dashboardmetrics | Persisted KPIs, forecast, top products/customers. One per workspace (upsert). |
| `BusinessHealthSnapshot` | businesshealthsnapshots | Health score, breakdown, explanation. One per workspace. |
| `BusinessInsight` | businessinsights | Executive summary + derived insights. One per workspace. |
| `Alert` | alerts | Smart alerts, opportunities, churn summary. One per workspace. |
| `Recommendation` | recommendations | Per-customer product recommendations. One per workspace. |

> **Dead models:** `Order.js` and `UploadBatch.js` exist in `backend/models/` but are not imported anywhere. They are legacy from Sprint 7, superseded by `Dataset.js` in Sprint 8. Scheduled for deletion.

### 5.5 Workspace Model

There is no multi-tenancy. All data is scoped to a hardcoded `DEFAULT_WORKSPACE_ID = 'demo-workspace'` defined in `backend/config/workspace.js`. Every model query includes `workspaceId` so future multi-tenancy requires only deriving this value from an authenticated user.

---

## 6. Business Intelligence Engine

The intelligence engine is the core of VertexIQ. It is a pipeline of pure, rule-based functions — no ML, no LLM. Same input always produces the same output.

### 6.1 Backend Intelligence (Sprint 6)

Orchestrated by `backend/services/intelligenceEngine.js`:

```
computeIntelligence(rows) → {
  metrics,          ← metricsService.deriveMetrics()
  demandSpikes,     ← metricsService.computeDemandSpikes()
  churnList,        ← churnService.computeChurnList()
  churnSummary,     ← churnService.churnRiskSummary()
  healthScore,      ← healthScoreService.computeBusinessHealthScore()
  opportunities,    ← alertsService.detectOpportunities()
  alerts,           ← alertsService.generateSmartAlerts()
  recommendations,  ← recommendationService.generateRecommendations()
  insights,         ← insightService.generateInsights()
  executiveSummary  ← executiveSummaryService.buildExecutiveSummary()
}
```

#### Metrics Service
- Total revenue, order count, unique customer count
- Top 5 products by revenue
- Top 5 customers by LTV
- Repeat purchase rate
- Monthly revenue trend
- Naïve linear revenue forecast (2 months ahead)
- Month-over-month demand spikes per product (≥30% growth)

#### Churn Service
- Rule-based risk classification per customer:
  - < 30 days inactive → Low
  - 30–60 days inactive → Medium
  - 60+ days inactive → High
- Revenue-at-risk calculation for high-risk customers

#### Health Score Service
- 6-component weighted score (0–100):
  - Revenue Growth (30%)
  - Customer Growth (15%)
  - Customer Retention / Inactivity (20%)
  - Repeat Purchase Rate (15%)
  - Customer Concentration Risk (10%)
  - Product Dependency (10%)
- Each component scored 0–100, then weighted average
- Natural language explanation generated per component

#### Alerts Service
- Generates prioritized alerts from:
  - High churn count → high priority danger
  - Revenue decline > 10% → high priority danger
  - Revenue growth > 15% → medium priority warning
  - Demand spikes per product → medium priority warning
  - Customer concentration > 20% → medium/high priority warning
- Opportunity detection:
  - Fast-growing products
  - Returning active customers
  - Upsell candidates (highest LTV)

#### Recommendation Service
- Popularity-gap algorithm per customer
- For each customer: finds products they haven't purchased, ranked by overall popularity
- Returns top recommendation with explanation

#### Insight Service
- Highest revenue month
- Fastest growing customer (orders/day)
- Most valuable customer
- Most purchased product
- Average order value
- Repeat purchase rate
- Monthly growth percentage

#### Executive Summary Service
- Composes all above into plain-English prose:
  - Revenue trend sentence
  - Customer growth sentence
  - Concentration note
  - Retention note
  - Recommended actions list

### 6.2 Frontend Intelligence (Sprint 10A + 10B)

A separate, richer computation layer in `src/services/`. Runs client-side on raw rows fetched from the backend. Adds:

| Module | Purpose |
|---|---|
| `trendAnalyzer.js` | Multi-metric trend analysis with confidence levels |
| `opportunityEngine.js` | Scored opportunity detection with momentum analysis |
| `riskAnalyzer.js` | Multi-type risk detection (decline, concentration, churn, dependency) |
| `businessIntelligenceScore.js` | 7-dimension BI score with stability and operational health |
| `executiveInsightEngine.js` | Structured executive sections (overview, wins, risks, recommendation, next steps) |
| `businessRecommendationEngine.js` | Strategy-level business recommendations (distinct from product recommendations) |
| `aiConfidence.js` | Confidence level computation based on data volume and trend consistency |
| `comparePeriods.js` | Current vs. previous period comparison for revenue, orders, customers, products |

---

## 7. Report Generation Pipeline

Implemented in Sprint 10C. Markdown export only (PDF scaffolded but not implemented).

```
aiInsightsData (from AI Insight Engine)
        │
        ▼
buildReportData(data)          ← src/services/report/reportData.js
  Shapes raw insight data into a source-agnostic report object
        │
        ▼
downloadMarkdownReport(report) ← src/services/report/markdownExporter.js
  Renders report object → Markdown string → Blob → browser download
```

**Report contents:**
1. Header with generation date and data source (demo vs. filename)
2. Business Intelligence Score table (overall + 5 sub-scores)
3. Executive Summary (overview, key wins, key risks, growth opportunities, recommendation, next steps)
4. KPI Comparison table (revenue, orders, customers, products — current vs. previous)
5. Opportunities list with priority and score
6. Risks list with severity
7. Recommendations list with priority, category, and expected impact

**Entry point:** `ExportReportButton.jsx` on the Dashboard page. Calls `buildReportData()` then `downloadMarkdownReport()`.

**Re-export wrapper:** `src/services/reportExportService.js` provides a stable import path.

---

## 8. Folder Structure

```
vertexiq/
├── backend/
│   ├── config/
│   │   ├── db.js                         # MongoDB connection (Mongoose)
│   │   └── workspace.js                  # DEFAULT_WORKSPACE_ID constant
│   ├── controllers/                      # 9 thin controllers (delegate to services)
│   │   ├── alertsController.js
│   │   ├── businessHealthController.js
│   │   ├── dashboardController.js
│   │   ├── datasetsController.js
│   │   ├── executiveSummaryController.js
│   │   ├── healthCheckController.js
│   │   ├── recommendationsController.js
│   │   ├── uploadController.js
│   │   └── workspaceController.js
│   ├── data/
│   │   ├── demoOrders.js                 # Hardcoded demo dataset (used when no upload)
│   │   └── staticContent.js              # Quick actions list
│   ├── middleware/
│   │   ├── errorHandler.js               # Centralized error + 404 handler
│   │   ├── requestLogger.js              # HTTP request logging
│   │   └── validateRequest.js            # Request body validation
│   ├── models/                           # 8 Mongoose schemas (2 are dead code)
│   │   ├── Alert.js
│   │   ├── BusinessHealthSnapshot.js
│   │   ├── BusinessInsight.js
│   │   ├── DashboardMetrics.js
│   │   ├── Dataset.js
│   │   ├── Order.js                      # ⚠ Dead code — superseded by Dataset.js
│   │   ├── Recommendation.js
│   │   └── UploadBatch.js                # ⚠ Dead code — superseded by Dataset.js
│   ├── routes/
│   │   ├── index.js                      # Central router — all routes registered here
│   │   ├── alertsRoutes.js
│   │   ├── businessHealthRoutes.js
│   │   ├── dashboardRoutes.js
│   │   ├── datasetsRoutes.js
│   │   ├── executiveSummaryRoutes.js
│   │   ├── healthRoutes.js
│   │   ├── recommendationsRoutes.js
│   │   ├── uploadRoutes.js
│   │   └── workspaceRoutes.js
│   ├── services/                         # 11 service modules (intelligence layer)
│   │   ├── alertsService.js
│   │   ├── churnService.js
│   │   ├── dataService.js                # Read-side: snapshot retrieval + demo fallback
│   │   ├── datasetService.js             # Dataset CRUD
│   │   ├── executiveSummaryService.js
│   │   ├── healthScoreService.js
│   │   ├── insightService.js
│   │   ├── intelligenceEngine.js         # Orchestrator: calls all service modules
│   │   ├── intelligencePersistenceService.js  # Write-side: upserts snapshots to MongoDB
│   │   ├── metricsService.js
│   │   └── recommendationService.js
│   ├── utils/
│   │   ├── AppError.js                   # Custom error class with statusCode
│   │   ├── asyncHandler.js               # Express async wrapper (catches promise rejections)
│   │   ├── dateUtils.js                  # monthKey(), daysSince()
│   │   └── logger.js                     # Console logger with timestamp + level
│   ├── server.js                         # Express entry point
│   ├── package.json                      # vertexiq-backend v0.1.0
│   └── .env.example
│
├── src/                                  # Vite + React frontend
│   ├── components/
│   │   ├── charts/
│   │   │   ├── ForecastChart.jsx          # Recharts area chart (actual + forecast)
│   │   │   └── HealthTrendChart.jsx       # Recharts line chart (health score trend)
│   │   ├── dashboard/
│   │   │   ├── DecisionFeedItem.jsx       # Expandable decision card with reasoning
│   │   │   ├── ExecutiveSummaryCard.jsx   # AI-generated executive summary display
│   │   │   ├── ExportReportButton.jsx     # Markdown report download trigger
│   │   │   ├── KpiComparisonCard.jsx      # Current vs. previous period KPI
│   │   │   ├── OpportunityPanel.jsx       # Scored opportunity list
│   │   │   └── RiskPanel.jsx              # Risk severity list
│   │   ├── landing/
│   │   │   ├── AnimatedCounter.jsx        # Animated number counter for landing metrics
│   │   │   ├── DashboardPreview.jsx       # Static dashboard preview image/mockup
│   │   │   ├── Footer.jsx                 # Landing page footer with links
│   │   │   └── TestimonialCard.jsx        # Customer testimonial card
│   │   ├── settings/
│   │   │   └── DatasetHistory.jsx         # Upload history list with select/delete
│   │   └── ui/
│   │       ├── AsyncState.jsx             # LoadingState, ErrorState, EmptyState, FallbackBanner
│   │       ├── Badge.jsx                  # Colored badge (danger, warning, success, accent, neutral)
│   │       ├── Button.jsx                 # Primary/secondary button with variants
│   │       ├── Card.jsx                   # Glass-morphism card container
│   │       ├── PulseDot.jsx               # Animated green pulse indicator
│   │       └── StatCard.jsx               # KPI stat card with icon, value, change indicator
│   ├── constants/
│   │   └── nav.js                         # NAV_ITEMS array — single source for sidebar routing
│   ├── contexts/
│   │   ├── DataContext.jsx                # dataVersion + upload/clear/select/delete actions
│   │   └── ThemeContext.jsx               # Dark/light mode toggle + localStorage persistence
│   ├── data/
│   │   ├── businessHealthData.js          # Static health score trend history (illustrative)
│   │   ├── dashboardData.js               # Quick actions list
│   │   ├── decisionData.js                # Hardcoded decision feed items (not computed)
│   │   ├── demoOrders.js                  # Demo dataset for offline fallback
│   │   └── landingData.js                 # Landing page metrics, features, testimonials, footer links
│   ├── hooks/
│   │   ├── useAppData.js                  # Convenience hook for DataContext
│   │   ├── useBackendResource.js          # API call + fallback + loading/error/retry
│   │   ├── useMediaQuery.js               # CSS media query hook
│   │   └── useTheme.js                    # Convenience hook for ThemeContext
│   ├── layouts/
│   │   ├── Navbar.jsx                     # Top bar: page title, search (decorative), theme toggle, avatar
│   │   ├── ProtectedLayout.jsx            # Sidebar + Navbar + content area
│   │   ├── PublicLayout.jsx               # Minimal header for landing/login
│   │   └── Sidebar.jsx                    # Persistent left nav (desktop) / drawer (mobile)
│   ├── pages/
│   │   ├── BusinessHealthPage.jsx
│   │   ├── ChurnPredictionPage.jsx
│   │   ├── DashboardPage.jsx
│   │   ├── DecisionCenterPage.jsx
│   │   ├── LandingPage.jsx
│   │   ├── LoginPage.jsx
│   │   ├── PlaceholderPage.jsx            # Shared stub for unbuilt routes
│   │   ├── ProductRecommendationPage.jsx
│   │   └── SettingsPage.jsx
│   ├── services/
│   │   ├── aiInsightEngine.js             # Sprint 10A orchestrator (client-side)
│   │   ├── alertsService.js               # Duplicate of backend (for offline fallback)
│   │   ├── apiClient.js                   # Axios client with interceptors
│   │   ├── businessIntelligenceScore.js   # Sprint 10B: 7-dimension BI score
│   │   ├── businessRecommendationEngine.js # Sprint 10B: strategy recommendations
│   │   ├── churnService.js                # Duplicate of backend (for offline fallback)
│   │   ├── executiveInsightEngine.js      # Sprint 10B: structured executive insights
│   │   ├── executiveSummaryService.js     # Duplicate of backend (for offline fallback)
│   │   ├── healthScoreService.js          # Duplicate of backend (for offline fallback)
│   │   ├── insightService.js              # Duplicate of backend (for offline fallback)
│   │   ├── intelligenceEngine.js          # Duplicate of backend (for offline fallback)
│   │   ├── localFallback.js               # Offline fallback layer (runs intelligence on demoOrders)
│   │   ├── metricsService.js              # Duplicate of backend (for offline fallback)
│   │   ├── opportunityEngine.js           # Sprint 10A: opportunity detection
│   │   ├── recommendationService.js       # Duplicate of backend (for offline fallback)
│   │   ├── report/
│   │   │   ├── markdownExporter.js        # Sprint 10C: Markdown rendering + download
│   │   │   └── reportData.js              # Sprint 10C: report data shaping
│   │   ├── reportExportService.js         # Sprint 10C: re-export wrapper
│   │   ├── riskAnalyzer.js                # Sprint 10A: risk detection
│   │   └── trendAnalyzer.js               # Sprint 10A: multi-metric trend analysis
│   ├── styles/
│   │   └── index.css                      # CSS custom properties (design tokens) + Tailwind v4 import
│   ├── utils/
│   │   ├── aiConfidence.js                # Sprint 10B: confidence level computation
│   │   ├── cn.js                          # Tailwind class merge utility
│   │   ├── comparePeriods.js              # Sprint 10B: current vs. previous period comparison
│   │   ├── csvParser.js                   # PapaParse wrapper + column validation
│   │   ├── dateUtils.js                   # monthKey(), daysSince() (duplicate of backend)
│   │   └── format.js                      # formatCurrency(), formatNumber()
│   ├── App.jsx                            # Route tree
│   └── main.jsx                           # React root with providers (BrowserRouter, ThemeProvider, DataProvider)
│
├── public/
│   ├── favicon.svg
│   ├── icons.svg
│   └── sample-orders.csv                  # Sample CSV for users to test with
│
├── docs/                                  # Project documentation
│   ├── architecture/
│   ├── deployment/
│   ├── ml/
│   ├── planning/
│   └── ui-ux/
│
├── index.html                             # Vite HTML shell
├── vite.config.js                         # React + Tailwind v4 + @ alias
├── package.json                           # Frontend dependencies
├── vercel.json                            # SPA rewrite for Vercel deployment
├── .env.example                           # Environment variable template
├── .gitignore
├── .oxlintrc.json                         # OxLint configuration
├── DEVLOG.md
├── README.md
└── LICENSE                                # MIT
```

---

## 9. Coding Conventions

### 9.1 File Naming

| Layer | Convention | Examples |
|---|---|---|
| Backend files | camelCase | `metricsService.js`, `uploadController.js` |
| Backend models | PascalCase | `Dataset.js`, `DashboardMetrics.js` |
| Frontend components | PascalCase | `StatCard.jsx`, `DashboardPage.jsx` |
| Frontend services | camelCase | `aiInsightEngine.js`, `localFallback.js` |
| Frontend hooks | camelCase with `use` prefix | `useBackendResource.js`, `useTheme.js` |

### 9.2 Module Pattern

- **Backend:** ES modules (`import`/`export`) throughout. `"type": "module"` in `package.json`.
- **Frontend:** ES modules. Vite resolves `@/` as `src/` via alias in `vite.config.js`.
- **Named exports** for all components and services. No default exports except `App.jsx` and route index files.

### 9.3 Backend Architecture Pattern

```
Route → Controller → Service → Model
```

- **Routes** define HTTP method + path, delegate to controllers
- **Controllers** are thin — validate input (via middleware), call service functions, format response
- **Services** contain all business logic. Pure functions where possible.
- **Models** define Mongoose schemas only. No business logic in models.

### 9.4 Error Handling

- Backend: `asyncHandler()` wraps every controller to catch promise rejections. `AppError` class carries `statusCode`. Centralized `errorHandler` middleware formats all errors.
- Frontend: `useBackendResource()` catches all fetch errors and falls back to local computation. API client interceptor wraps errors with `isNetworkError` flag.

### 9.5 API Response Shape

Every backend endpoint returns:
```json
{ "success": true, "data": { ... } }
```
The Axios interceptor on the frontend unwraps this — callers receive only the `data` object.

### 9.6 Git Commit Convention

Conventional Commits format:
```
feat(scope): description
fix(scope): description
docs: description
```

---

## 10. UI Conventions

### 10.1 Design System

CSS custom properties defined in `src/styles/index.css`:
- `--color-bg`, `--color-surface`, `--color-ink`, `--color-muted`, `--color-accent`, `--color-border`
- Dark mode variants: `--color-bg-dark`, `--color-surface-dark`, etc.
- Accent soft: `--color-accent-soft`, `--color-accent-soft-dark`
- Semantic: `--color-danger`, `--color-warning`, `--color-success`

### 10.2 Dark Mode

Implemented via Tailwind's `dark:` variant. `ThemeContext` toggles `.dark` class on `<html>`. All components use `dark:` utilities alongside light defaults.

### 10.3 Component Patterns

- **Card:** Glass-morphism container with border, background, padding, and rounded corners
- **StatCard:** KPI display with icon, value, change indicator (green/red), and label
- **Badge:** Colored pill with variants: `danger`, `warning`, `success`, `accent`, `neutral`
- **Button:** Primary (accent background) and secondary (bordered) variants
- **AsyncState:** Standardized loading spinner, error message with retry button, empty state, and fallback banner

### 10.4 Animation

Framer Motion used throughout:
- `fadeUp` variant for staggered section entrances on page load
- `whileInView` for landing page scroll animations
- Hover elevation on cards (`hover:shadow-lg`, `hover:-translate-y-0.5`)
- `AnimatedCounter` for landing page metric numbers

### 10.5 Typography

- Tailwind's default font stack (system fonts)
- `font-data` class applied to numerical values for tabular number rendering
- Uppercase tracking for labels (`text-xs font-medium uppercase tracking-wide`)

### 10.6 Layout

- Sidebar: 256px fixed width on desktop, slide-in drawer on mobile
- Content area: full remaining width with `space-y-6` vertical rhythm
- Grid system: `grid-cols-1` → `lg:grid-cols-3` responsive pattern
- Max width: `max-w-6xl` for landing page sections

---

## 11. Completed Sprints

| Sprint | Delivered | Key Files |
|---|---|---|
| **1** | Project planning, SRS, product vision, system architecture | `docs/planning/` (files created, content now empty) |
| **2** | Landing page, public layout, login page, design system | `LandingPage.jsx`, `PublicLayout.jsx`, `LoginPage.jsx`, `index.css` |
| **3** | Dashboard, sidebar, navbar, dark mode, protected layout | `DashboardPage.jsx`, `Sidebar.jsx`, `Navbar.jsx`, `ThemeContext.jsx` |
| **4** | CSV upload, client-side parsing, live dashboard integration | `csvParser.js`, `SettingsPage.jsx` (original version) |
| **6** | Complete intelligence engine (metrics, churn, health, alerts, recommendations, insights, executive summary) | `backend/services/*.js`, all intelligence modules |
| **7** | Backend API, MongoDB persistence, frontend–backend integration, deployment configs | `server.js`, all controllers, all routes, all models, `apiClient.js`, `useBackendResource.js` |
| **8** | Dataset history, multi-dataset selection, re-run intelligence on select | `datasetsController.js`, `datasetService.js`, `DatasetHistory.jsx` |
| **9** | Workspace persistence, deployment readiness, CORS configuration | `workspaceController.js`, `workspace.js`, CORS setup in `server.js` |
| **10A** | Trend analyzer, opportunity engine, risk analyzer, AI insight engine (all client-side) | `trendAnalyzer.js`, `opportunityEngine.js`, `riskAnalyzer.js`, `aiInsightEngine.js` |
| **10B** | BI score, executive insight engine, business recommendation engine, KPI comparison cards, opportunity/risk panels, AI confidence | `businessIntelligenceScore.js`, `executiveInsightEngine.js`, `businessRecommendationEngine.js`, `KpiComparisonCard.jsx`, `OpportunityPanel.jsx`, `RiskPanel.jsx` |
| **10C** (partial) | CSV validation improvements, API error handling, markdown report export | `csvParser.js` update, `errorHandler.js` update, `report/` directory, `ExportReportButton.jsx` |

> **Note:** Sprint 5 has no dedicated commit in git history. Its scope was likely merged into Sprint 6.

---

## 12. Remaining Sprint 10C Work

Sprint 10C has been completed. The following items were addressed:

1. ~~**Branding cleanup**~~ — ✅ All 19 "Aura AI" references renamed to "VertexIQ" across 11 files
2. ~~**README rewrite**~~ — ✅ Complete professional README with correct name, tech stack, and setup instructions
3. ~~**Nav status labels**~~ — ✅ Churn, Recommendations, and Settings marked as `'live'`
4. ~~**Dead code removal**~~ — ✅ `Order.js` and `UploadBatch.js` deleted
5. ~~**Lint warnings**~~ — ✅ All actionable lint warnings resolved (0 errors, 2 informational warnings)
6. ~~**Documentation**~~ — ✅ `PROJECT_CONTEXT.md`, `PROJECT_MEMORY.md`, `AI_DEVELOPER_GUIDE.md`, `SYSTEM_OVERVIEW.md`, `SPRINT_HISTORY.md` populated
7. ~~**Dashboard UX polish**~~ — ✅ Loading skeletons, empty states, card polish, chart tooltips

The following items remain for future sprints:

1. **PDF report export** — Code scaffolds for `pdfExporter.js` but the file does not exist
2. **Reports page** — `/app/reports` still renders `PlaceholderPage`; the export button lives only on the Dashboard

---

## 13. Future Roadmap

The following items are planned but not yet implemented:

### Important Polish
- Connect Decision Center to live computed data
- Create `/api/churn` endpoint for Churn Prediction page
- Build Reports page
- Move Sprint 10A/10B intelligence computation to the backend
- Add PDF report export
- Add authentication (JWT)
- Add unit tests for intelligence services
- Add rate limiting and input validation
- Make hardcoded business assumptions configurable
- Implement search and notifications
- Add CI/CD pipeline

### Optional
- Build Customer Analytics, Sales Forecast, Review Sentiment, and Profile pages
- Add health score historical snapshots for real trend charts
- Real-time updates (WebSocket/SSE)
- Localization support
- Performance optimization for large datasets

---

## 14. Environment Variables

### Frontend (`.env`)
```
VITE_API_BASE_URL=http://localhost:5000/api
```

### Backend (`backend/.env`)
```
PORT=5000
MONGODB_URI=<mongodb_connection_string>
NODE_ENV=development
CORS_ORIGIN=http://localhost:5173
```

---

## 15. Running the Project

### Frontend
```bash
npm install        # from project root
npm run dev        # starts Vite dev server on :5173
```

### Backend
```bash
cd backend
npm install
npm run dev        # starts Express with nodemon on :5000
```

### Prerequisites
- Node.js (v18+)
- MongoDB instance (local or Atlas)
- Both frontend and backend must run simultaneously
