# VertexIQ — System Overview

> Complete technical reference for the VertexIQ platform. Every diagram, endpoint, schema, and data flow documented here reflects the actual codebase as of Sprint 10C. Nothing is aspirational.

---

## 1. Overall Architecture

```
┌─────────────────────────────────────────────────────────────────────┐
│                          USER'S BROWSER                            │
│                                                                     │
│  ┌─────────────┐    ┌─────────────┐    ┌──────────────────────┐    │
│  │  React SPA   │    │  Axios HTTP  │    │  Client-side BI      │    │
│  │  (Vite 8)    │───▶│  apiClient   │    │  (Sprint 10A/10B)    │    │
│  │              │    │              │    │  aiInsightEngine.js   │    │
│  └──────┬───────┘    └──────┬───────┘    └──────────┬───────────┘    │
│         │                   │                       │                │
│         │ Renders           │ REST calls            │ Fetches raw    │
│         │ snapshots         │ /api/*                │ rows, computes │
│         │                   │                       │ locally        │
└─────────┼───────────────────┼───────────────────────┼────────────────┘
          │                   │                       │
          │                   ▼                       │
          │      ┌────────────────────────┐           │
          │      │     EXPRESS BACKEND     │           │
          │      │                        │◀──────────┘
          │      │  Middleware Pipeline:   │
          │      │  CORS → JSON → Logger  │
          │      │  → Routes → Error      │
          │      │                        │
          │      │  /api/upload (POST)     │──── Triggers intelligence
          │      │  /api/dashboard (GET)   │──── Reads snapshot
          │      │  /api/datasets/:id(GET) │──── Returns raw rows
          │      │  ... (14 endpoints)    │
          │      └───────────┬────────────┘
          │                  │
          │                  │ Mongoose ODM
          │                  ▼
          │      ┌────────────────────────┐
          │      │       MONGODB          │
          │      │                        │
          │      │  datasets              │
          │      │  dashboardmetrics      │
          │      │  businesshealthsnaps   │
          │      │  businessinsights      │
          │      │  alerts                │
          │      │  recommendations       │
          │      └────────────────────────┘
          │
          │ If backend unreachable:
          ▼
┌──────────────────────────┐
│  localFallback.js        │
│  Runs intelligence       │
│  engine on demoOrders    │
│  client-side             │
└──────────────────────────┘
```

### Two Intelligence Layers

VertexIQ has two separate intelligence computation paths:

| Layer | Location | Trigger | Persistence | Covers |
|---|---|---|---|---|
| **Backend Intelligence** (Sprint 6/7) | `backend/services/intelligenceEngine.js` | CSV upload or dataset select | MongoDB snapshots | Metrics, churn, health score, alerts, opportunities, recommendations, insights, executive summary |
| **Client-side Intelligence** (Sprint 10A/10B) | `src/services/aiInsightEngine.js` | Dashboard page load | None (computed on every load) | Trends, BI score, executive insights, business recommendations, KPI comparisons, confidence |

The backend layer powers: Dashboard KPIs, Business Health page, Alerts, Product Recommendations.
The client-side layer powers: Executive Summary Card, KPI Comparison Cards, Opportunity Panel, Risk Panel, Export Report button.

---

## 2. Frontend Architecture

### 2.1 Boot Sequence

```
index.html
  └─ src/main.jsx
       └─ <StrictMode>
            └─ <BrowserRouter>
                 └─ <ThemeProvider>          ← Dark/light mode
                      └─ <DataProvider>      ← dataVersion + upload/clear/select/delete
                           └─ <App />        ← Route tree
```

### 2.2 Route Tree

```
<Routes>
  ├─ <PublicLayout>                          ← Minimal header, no sidebar
  │    ├─ /              → LandingPage
  │    └─ /login         → LoginPage
  │
  └─ <ProtectedLayout>                      ← Sidebar + Navbar + content
       ├─ /app                → DashboardPage
       ├─ /app/business-health → BusinessHealthPage
       ├─ /app/decision-center → DecisionCenterPage
       ├─ /app/customers       → PlaceholderPage("Customer Analytics")
       ├─ /app/churn           → ChurnPredictionPage
       ├─ /app/recommendations → ProductRecommendationPage
       ├─ /app/forecast        → PlaceholderPage("Sales Forecast")
       ├─ /app/sentiment       → PlaceholderPage("Review Sentiment")
       ├─ /app/reports         → PlaceholderPage("Reports")
       ├─ /app/settings        → SettingsPage
       └─ /app/profile         → PlaceholderPage("Profile")
```

### 2.3 Data Fetching Architecture

```
                    ┌──────────────────────┐
                    │    Page Component     │
                    │   (e.g. Dashboard)    │
                    └──────────┬───────────┘
                               │ calls
                               ▼
                    ┌──────────────────────┐
                    │  useBackendResource   │
                    │  (apiCall, fallback,  │
                    │   [dataVersion])      │
                    └────┬────────────┬────┘
                         │            │
                    success        failure
                         │            │
                         ▼            ▼
                    ┌─────────┐  ┌──────────────┐
                    │ apiCall  │  │ fallbackFn   │
                    │ (Axios)  │  │ (localFall-  │
                    │          │  │  back.js)    │
                    └────┬─────┘  └──────┬───────┘
                         │               │
                         ▼               ▼
                    Backend data    Demo data
                    (isFallback     (isFallback
                     = false)        = true)
```

**State returned to page:** `{ data, loading, error, isFallback, retry }`

**Re-fetch trigger:** `dataVersion` (integer in `DataContext`). Bumped by `uploadData()`, `clearData()`, `selectDataset()`, `removeDataset()`. Every page's `useBackendResource` hook has `[dataVersion]` in its dependency array.

### 2.4 Context Architecture

```
DataContext
├─ State: dataVersion (integer, starts at 0)
├─ Actions:
│   ├─ uploadData(fileName, rows) → POST /api/upload → bump dataVersion
│   ├─ clearData()                → DELETE /api/upload → bump dataVersion
│   ├─ selectDataset(id)          → POST /api/datasets/:id/select → bump dataVersion
│   └─ removeDataset(id)          → DELETE /api/datasets/:id → bump dataVersion
└─ No data cache. "Which dataset is active" is MongoDB truth (Dataset.isActive).

ThemeContext
├─ State: theme ("dark" | "light")
├─ Actions: toggleTheme(), setTheme(value)
├─ Persistence: localStorage["vertexiq-theme"] (migrates from legacy "aura-theme" key on first load)
└─ Side effect: toggles .dark class on <html> element
```

### 2.5 API Client

`src/services/apiClient.js` — Axios instance with:

| Config | Value |
|---|---|
| Base URL | `VITE_API_BASE_URL` env var (default: `http://localhost:5000/api`) |
| Timeout | 8000ms |
| Content-Type | `application/json` |

**Response interceptor:** Unwraps `{ success, data }` → returns `data`. Wraps errors with `isNetworkError` boolean.

**Exported methods:**

| Method | HTTP | Endpoint |
|---|---|---|
| `api.getDashboard()` | GET | `/dashboard` |
| `api.getBusinessHealth()` | GET | `/business-health` |
| `api.getExecutiveSummary()` | GET | `/executive-summary` |
| `api.getAlerts()` | GET | `/alerts` |
| `api.getRecommendations()` | GET | `/recommendations` |
| `api.getUploadStatus()` | GET | `/upload/status` |
| `api.uploadData(fileName, rows)` | POST | `/upload` |
| `api.clearUpload()` | DELETE | `/upload` |
| `api.getDatasets()` | GET | `/datasets` |
| `api.getDataset(id)` | GET | `/datasets/:id` |
| `api.selectDataset(id)` | POST | `/datasets/:id/select` |
| `api.deleteDataset(id)` | DELETE | `/datasets/:id` |
| `api.getCurrentWorkspace()` | GET | `/workspace/current` |

---

## 3. Backend Architecture

### 3.1 Server Boot Sequence

```
backend/server.js
  ├─ Load .env (dotenv/config)
  ├─ Create Express app
  ├─ Configure middleware:
  │   ├─ CORS (origin from CORS_ORIGIN env, supports comma-separated list)
  │   ├─ express.json() body parser
  │   └─ requestLogger (logs method + path + status + response time)
  ├─ Mount routes: app.use('/api', apiRoutes)
  ├─ Mount error handlers: notFoundHandler → errorHandler
  └─ connectDB() → app.listen(PORT)
```

### 3.2 Middleware Pipeline

```
Request
  │
  ├─ CORS check
  ├─ JSON body parsing
  ├─ requestLogger (logs to console)
  │
  ├─ Route matching (/api/*)
  │   └─ Controller (wrapped in asyncHandler)
  │       └─ Service function
  │           └─ Model (Mongoose query)
  │
  ├─ notFoundHandler (404 for unmatched routes)
  └─ errorHandler (formats AppError or unexpected errors)
```

### 3.3 Route Registration

All routes are registered in `backend/routes/index.js`:

```javascript
router.use('/health',            healthRoutes)
router.use('/dashboard',         dashboardRoutes)
router.use('/business-health',   businessHealthRoutes)
router.use('/executive-summary', executiveSummaryRoutes)
router.use('/alerts',            alertsRoutes)
router.use('/recommendations',   recommendationsRoutes)
router.use('/upload',            uploadRoutes)
router.use('/datasets',          datasetsRoutes)
router.use('/workspace',         workspaceRoutes)
```

### 3.4 REST API Reference

#### Health

| Method | Path | Controller | Description |
|---|---|---|---|
| GET | `/api/health` | `healthCheckController.getHealth` | Server health check. Returns `{ status: "ok" }` |

#### Dashboard

| Method | Path | Controller | Description |
|---|---|---|---|
| GET | `/api/dashboard` | `dashboardController.getDashboard` | Returns KPIs (revenue, profit, growth, retention), forecast data, top 5 products, top 5 customers, quick actions, health score |

**Response shape:**
```json
{
  "isDemoData": true|false,
  "fileName": "orders.csv"|null,
  "businessHealthScore": { "score": 72, "change": 0 },
  "kpis": [
    { "id": "revenue", "label": "Revenue", "value": 150000, "change": 12.5, "format": "currency", "icon": "revenue" },
    { "id": "profit", "label": "Profit", "value": 48000, "change": 12.5, "format": "currency", "icon": "profit" },
    { "id": "growth", "label": "Customer Growth", "value": 45, "change": 12.5, "format": "number", "icon": "growth" },
    { "id": "retention", "label": "Retention Rate", "value": 85, "change": -15, "format": "percent", "icon": "retention" }
  ],
  "forecastData": [ { "month": "2026-07", "revenue": 25000, "isForecast": false }, ... ],
  "topProducts": [ { "name": "Product A", "revenue": 50000, "orders": 120 }, ... ],
  "topCustomers": [ { "name": "Customer A", "ltv": 25000, "orders": 30 }, ... ],
  "quickActions": [ { "id": 1, "text": "Review churn predictions", "link": "/app/churn" }, ... ]
}
```

#### Business Health

| Method | Path | Controller | Description |
|---|---|---|---|
| GET | `/api/business-health` | `businessHealthController.getBusinessHealth` | Returns health score (0–100), component breakdown, and natural language explanation |

**Response shape:**
```json
{
  "score": 72,
  "breakdown": [
    { "label": "Revenue Growth", "weight": 30, "contribution": 24, "status": "good" },
    ...
  ],
  "explanation": [ "Revenue is growing steadily...", ... ],
  "isDemoData": true|false,
  "fileName": "orders.csv"|null
}
```

#### Executive Summary

| Method | Path | Controller | Description |
|---|---|---|---|
| GET | `/api/executive-summary` | `executiveSummaryController.getExecutiveSummary` | Returns executive summary text, insights list |

#### Alerts

| Method | Path | Controller | Description |
|---|---|---|---|
| GET | `/api/alerts` | `alertsController.getAlerts` | Returns smart alerts, opportunities, and churn summary |

**Response shape:**
```json
{
  "alerts": [ { "id": 1, "type": "danger"|"warning"|"info", "text": "...", "priority": "high"|"medium"|"low" }, ... ],
  "opportunities": [ { "id": 1, "text": "...", "impact": "..." }, ... ],
  "churnSummary": { "highCount": 5, "mediumCount": 12, "lowCount": 28, "revenueAtRisk": 45000, "highRiskRatio": 0.11 },
  "isDemoData": true|false
}
```

#### Recommendations

| Method | Path | Controller | Description |
|---|---|---|---|
| GET | `/api/recommendations` | `recommendationsController.getRecommendations` | Returns per-customer product recommendations |

**Response shape:**
```json
{
  "recommendations": [
    { "customer": "Alice", "purchased": ["A", "B"], "recommended": "C", "reason": null },
    { "customer": "Bob", "purchased": ["A", "B", "C", "D"], "recommended": null, "reason": "Already bought all popular products" }
  ],
  "isDemoData": true|false
}
```

#### Upload

| Method | Path | Controller | Description |
|---|---|---|---|
| POST | `/api/upload` | `uploadController.uploadData` | Upload CSV rows. Creates Dataset, generates and persists all intelligence. Body: `{ fileName, rows }` |
| DELETE | `/api/upload` | `uploadController.clearUpload` | Deactivates active dataset. Clears all intelligence snapshots. Reverts to demo data. |
| GET | `/api/upload/status` | `uploadController.getUploadStatus` | Returns `{ isDemoData, fileName }` |

**POST response:**
```json
{ "datasetId": "ObjectId", "fileName": "orders.csv", "rowCount": 150 }
```

#### Datasets

| Method | Path | Controller | Description |
|---|---|---|---|
| GET | `/api/datasets` | `datasetsController.getDatasets` | List all datasets (metadata only — no embedded rows). Sorted by `uploadedAt` descending. |
| GET | `/api/datasets/:id` | `datasetsController.getDataset` | Full dataset including raw rows. Used by client-side AI Insight Engine. |
| DELETE | `/api/datasets/:id` | `datasetsController.deleteDataset` | Delete dataset. If it was active, clears intelligence snapshots. |
| POST | `/api/datasets/:id/select` | `datasetsController.selectDataset` | Makes this dataset active. Regenerates all intelligence from its rows. |

#### Workspace

| Method | Path | Controller | Description |
|---|---|---|---|
| GET | `/api/workspace/current` | `workspaceController.getCurrentWorkspace` | Returns `{ workspaceId, isDemoData, fileName, datasetId }` |

---

## 4. Data Flow Diagrams

### 4.1 CSV Upload Flow

```
User selects CSV file
       │
       ▼
┌────────────────────────────┐
│ PapaParse (client-side)    │
│ parseCSVFile(file)         │
│ Returns: { rows, fields }  │
└──────────────┬─────────────┘
               │
               ▼
┌────────────────────────────┐
│ validateRows(fields, len)  │
│ Checks: customer_name,     │
│ product_name, order_value,  │
│ order_date columns exist    │
│ Checks: row count > 0      │
└──────────────┬─────────────┘
               │ valid
               ▼
┌────────────────────────────┐
│ Preview table (first 10    │
│ rows) shown to user        │
│ User clicks "Confirm"      │
└──────────────┬─────────────┘
               │
               ▼
┌────────────────────────────┐
│ DataContext.uploadData()   │
│ → api.uploadData(name,rows)│
│ → POST /api/upload         │
└──────────────┬─────────────┘
               │
               ▼
┌────────────────────────────┐
│ uploadController           │
│ → createDataset()          │
│   (saves rows to MongoDB)  │
│ → generateAndPersist-      │
│   Intelligence()           │
└──────────────┬─────────────┘
               │
               ▼
┌────────────────────────────┐
│ intelligenceEngine         │
│ .computeIntelligence(rows) │
│                            │
│ Runs all 7 services:       │
│ metrics, churn, health,    │
│ alerts, opportunities,     │
│ recommendations, insights, │
│ executive summary          │
└──────────────┬─────────────┘
               │
               ▼
┌────────────────────────────┐
│ intelligencePersistence    │
│ Service                    │
│                            │
│ Upserts 5 snapshots:       │
│ DashboardMetrics           │
│ BusinessHealthSnapshot     │
│ BusinessInsight            │
│ Alert                      │
│ Recommendation             │
└──────────────┬─────────────┘
               │
               ▼
┌────────────────────────────┐
│ Response: 201 Created      │
│ { datasetId, fileName,     │
│   rowCount }               │
└──────────────┬─────────────┘
               │
               ▼
┌────────────────────────────┐
│ DataContext bumps           │
│ dataVersion (0 → 1)        │
│                            │
│ Every page's useBackend-   │
│ Resource re-fetches via    │
│ its dependency on          │
│ [dataVersion]              │
└────────────────────────────┘
```

### 4.2 Dashboard Page Load Flow

```
DashboardPage mounts
       │
       ├─── useBackendResource(api.getDashboard, getLocalDashboard, [dataVersion])
       │         │
       │         ▼
       │    GET /api/dashboard
       │         │
       │         ├── Snapshot exists? → Read DashboardMetrics + BusinessHealthSnapshot → Return
       │         │
       │         └── No snapshot? → computeIntelligence(demoOrders) in-memory → Return (isDemoData: true)
       │
       ├─── useBackendResource(api.getAlerts, getLocalAlerts, [dataVersion])
       │         │
       │         ▼
       │    GET /api/alerts → Read Alert snapshot or demo fallback
       │
       └─── fetchAndGenerateAIInsights()      ← Sprint 10A/10B client-side path
                 │
                 ▼
            GET /api/workspace/current
                 │
                 ├── datasetId exists?
                 │         │
                 │         ▼
                 │    GET /api/datasets/:id → raw rows
                 │         │
                 │         ▼
                 │    generateAIInsights(rows) ← runs entirely in browser
                 │    Returns: headline, summary, highlights, recommendations,
                 │    trends, opportunities, risks, businessIntelligenceScore,
                 │    confidence, executiveInsights, structuredRecommendations,
                 │    comparisons, metricsSummary
                 │
                 └── No datasetId?
                          │
                          ▼
                     generateAIInsights(demoOrders) ← demo data, still computed
```

### 4.3 Dataset Selection Flow

```
User clicks "Select" on a historical dataset
       │
       ▼
DataContext.selectDataset(id)
       │
       ▼
POST /api/datasets/:id/select
       │
       ▼
datasetsController.selectDataset
  ├── selectDatasetById(workspaceId, id)
  │     ├── Set all datasets' isActive = false
  │     └── Set selected dataset's isActive = true
  │
  └── generateAndPersistIntelligence(workspaceId, dataset)
        └── Full intelligence pipeline re-runs on selected dataset's rows
            └── All 5 snapshots upserted with new data
       │
       ▼
DataContext bumps dataVersion → all pages refetch
```

### 4.4 Offline Fallback Flow

```
useBackendResource(apiCall, fallbackCompute, deps)
       │
       ▼
  try { data = await apiCall() }
       │
       ├── SUCCESS → setState({ data, isFallback: false })
       │
       └── FAILURE (network error, timeout, CORS)
                │
                ▼
           try { data = fallbackCompute() }
                │
                ├── SUCCESS → setState({ data, isFallback: true, error: originalError })
                │                FallbackBanner shown to user
                │
                └── FAILURE → setState({ data: null, error: originalError })
                                 ErrorState shown with Retry button
```

---

## 5. Business Intelligence Engine — Detailed Flow

### 5.1 Backend Intelligence Pipeline

```
computeIntelligence(rows)
       │
       ├── deriveMetrics(rows)
       │     ├── Total revenue, order count, unique customers
       │     ├── Revenue by month (sorted ascending)
       │     ├── Revenue growth % (last month vs. previous)
       │     ├── Top 5 products by revenue
       │     ├── Top 5 customers by LTV
       │     ├── Repeat purchase rate (% customers with >1 order)
       │     ├── Monthly forecast (naïve linear: 2 months ahead)
       │     └── Returns: { revenue, orderCount, customerCount, revenueGrowthPct,
       │                     topProducts, topCustomers, repeatPurchaseRate,
       │                     forecastData, byProduct, byCustomer }
       │
       ├── computeDemandSpikes(rows)
       │     └── Products with ≥30% MoM unit growth
       │
       ├── computeChurnList(rows, referenceDate)
       │     ├── For each customer: last order date → days inactive
       │     ├── <30 days = Low, 30–60 = Medium, 60+ = High
       │     └── Returns: [{ name, lastOrderDate, daysInactive, riskLevel, ltv }]
       │
       ├── churnRiskSummary(churnList)
       │     └── Returns: { highCount, mediumCount, lowCount, revenueAtRisk, highRiskRatio }
       │
       ├── computeBusinessHealthScore({revenueGrowthPct, customerGrowthPct, churnSummary, repeatPurchaseRate, topCustomerSharePct, topProductSharePct})
       │     ├── 6 weighted components → composite score (0–100)
       │     ├── Per-component status: good | neutral | bad
       │     ├── Natural language explanation per component
       │     └── Returns: { score, breakdown[], explanation[] }
       │
       ├── detectOpportunities({metrics, churnList, demandSpikes})
       │     ├── Fast-growing products
       │     ├── Returning active customers
       │     ├── Upsell candidates (highest LTV)
       │     └── Returns: [{ id, text, impact }]
       │
       ├── generateSmartAlerts({metrics, churnList, churnSummary, topCustomerSharePct, demandSpikes})
       │     ├── High churn count → danger/high
       │     ├── Revenue decline >10% → danger/high
       │     ├── Revenue growth >15% → warning/medium
       │     ├── Demand spikes → warning/medium
       │     ├── Concentration >20% → warning/medium or high
       │     └── Returns: [{ id, type, text, priority }]
       │
       ├── generateRecommendations(rows)
       │     ├── For each customer: find products not purchased, rank by global popularity
       │     └── Returns: [{ customer, purchased[], recommended, reason }]
       │
       ├── generateInsights(rows, metrics)
       │     ├── Highest revenue month
       │     ├── Fastest growing customer
       │     ├── Most valuable customer
       │     ├── Most purchased product
       │     ├── Average order value
       │     ├── Repeat purchase rate
       │     └── Returns: [{ label, value, detail }]
       │
       └── buildExecutiveSummary({metrics, insights, churnSummary, topCustomerSharePct, topProductSharePct, opportunities})
             └── Returns: { revenueSummary, customerSummary, concentrationNote, retentionNote, recommendations[] }
```

### 5.2 Client-side Intelligence Pipeline (Sprint 10A/10B)

```
generateAIInsights(rows, meta)
       │
       ├── deriveMetrics(rows)                    ← same function as backend
       ├── computeProductMomentum(rows)           ← Sprint 10A
       ├── analyzeRevenueTrend(rows)              ← Sprint 10A: direction, %, confidence
       ├── analyzeOrdersTrend(rows)               ← Sprint 10A
       ├── analyzeCustomerGrowth(rows)            ← Sprint 10A
       ├── analyzeProductGrowth(rows)             ← Sprint 10A
       │
       ├── detectOpportunities(rows, {metrics, momentum})   ← Sprint 10A
       │     ├── Product momentum opportunity
       │     ├── Demand spike opportunity
       │     ├── Cross-sell opportunity
       │     ├── Upsell opportunity
       │     └── Returns: [{ title, reason, priority, score }]
       │
       ├── detectRisks(rows, {metrics, momentum, revenueTrend})  ← Sprint 10A
       │     ├── Revenue decline risk
       │     ├── Customer concentration risk
       │     ├── Churn risk
       │     ├── Product dependency risk
       │     └── Returns: [{ type, severity, description }]
       │
       ├── computeBusinessIntelligenceScore(rows, precomputed)  ← Sprint 10B
       │     ├── 7 dimensions: RevGrowth, CustGrowth, Retention, ProductPerf, Stability, Risk, OpHealth
       │     ├── Weighted overall score (0–100)
       │     └── Returns: { overall, growth, retention, stability, risk, operations, breakdown[] }
       │
       ├── computeConfidence({rowCount, trends})  ← Sprint 10B
       │     └── Returns: "High" | "Medium" | "Low"
       │
       ├── generateExecutiveInsights({metrics, trends, opportunities, risks, biScore, confidence})  ← Sprint 10B
       │     └── Returns: { overview, keyWins[], keyRisks[], growthOpportunities[], executiveRecommendation, nextSteps[] }
       │
       ├── generateBusinessRecommendations({biScore, risks, opportunities, trends})  ← Sprint 10B
       │     └── Returns: [{ priority, category, title, explanation, expectedImpact }]
       │
       ├── Compare periods:  ← Sprint 10B
       │     ├── compareRevenue(rows)
       │     ├── compareOrders(rows)
       │     ├── compareCustomers(rows)
       │     └── compareProducts(rows)
       │     Each returns: { current, previous, change, changePercent }
       │
       └── Compose final output:
             ├── headline (built from revenue trend + critical risk)
             ├── summary (built from all trends + top opportunity/risk)
             ├── highlights[] (trend percentages + top opportunities/risks)
             ├── recommendations[] (from risks + opportunities)
             ├── trends, opportunities, risks
             ├── businessIntelligenceScore, confidence
             ├── executiveInsights, structuredRecommendations
             ├── comparisons, metrics (trimmed summary)
             └── isEmpty, isDemoData, fileName
```

---

## 6. MongoDB Data Flow

### 6.1 Write Path

```
POST /api/upload { fileName, rows }
       │
       ▼
createDataset(workspaceId, fileName, rows)
  ├── Set all existing datasets for workspace → isActive: false
  └── Create new Dataset → isActive: true
       │
       ▼
generateAndPersistIntelligence(workspaceId, dataset)
  ├── computeIntelligence(rows)           ← pure function, no I/O
  └── Promise.all([                       ← 5 parallel upserts
        DashboardMetrics.findOneAndUpdate({ workspaceId }, {...}, { upsert: true }),
        BusinessHealthSnapshot.findOneAndUpdate({ workspaceId }, {...}, { upsert: true }),
        BusinessInsight.findOneAndUpdate({ workspaceId }, {...}, { upsert: true }),
        Alert.findOneAndUpdate({ workspaceId }, {...}, { upsert: true }),
        Recommendation.findOneAndUpdate({ workspaceId }, {...}, { upsert: true }),
      ])
```

### 6.2 Read Path

```
GET /api/dashboard
       │
       ▼
getDashboardSnapshot(workspaceId)
  ├── DashboardMetrics.findOne({ workspaceId }).lean()
  ├── BusinessHealthSnapshot.findOne({ workspaceId }).lean()
  │
  ├── Both exist? → Return persisted data (isDemoData: false)
  └── Either missing? → computeIntelligence(demoOrders) in-memory → Return (isDemoData: true)
```

**Demo intelligence is cached:** `getDemoIntelligence()` computes once and caches in a module-level variable. Never persisted to MongoDB.

### 6.3 Clear Path

```
DELETE /api/upload
       │
       ▼
  ├── Set active dataset → isActive: false
  └── clearPersistedIntelligence(workspaceId)
        └── Promise.all([
              DashboardMetrics.deleteOne({ workspaceId }),
              BusinessHealthSnapshot.deleteOne({ workspaceId }),
              BusinessInsight.deleteOne({ workspaceId }),
              Alert.deleteOne({ workspaceId }),
              Recommendation.deleteOne({ workspaceId }),
            ])
       │
       ▼
  All subsequent GETs fall through to demo data
```

### 6.4 Database Schema Reference

#### Dataset
```javascript
{
  workspaceId: String (indexed),
  fileName: String,
  rowCount: Number,
  rows: [{
    customer_name: String,
    product_name: String,
    order_value: Number,
    order_date: Date
  }],
  isActive: Boolean (default: true),
  uploadedAt: Date (default: now)
}
// Indexes: { workspaceId, isActive }, { workspaceId, uploadedAt: -1 }
```

#### DashboardMetrics
```javascript
{
  workspaceId: String (unique, indexed),
  datasetId: ObjectId (ref: Dataset),
  fileName: String,
  kpis: [Mixed],           // shape owned by intelligencePersistenceService
  forecastData: [Mixed],
  topProducts: [Mixed],
  topCustomers: [Mixed],
  generatedAt: Date
}
```

#### BusinessHealthSnapshot
```javascript
{
  workspaceId: String (unique, indexed),
  datasetId: ObjectId,
  fileName: String,
  score: Number,           // 0–100
  breakdown: [Mixed],      // [{ label, weight, contribution, status }]
  explanation: [String],
  generatedAt: Date
}
```

#### BusinessInsight
```javascript
{
  workspaceId: String (unique, indexed),
  datasetId: ObjectId,
  fileName: String,
  executiveSummary: Mixed,  // { revenueSummary, customerSummary, concentrationNote, retentionNote, recommendations }
  insights: [Mixed],        // [{ label, value, detail }]
  generatedAt: Date
}
```

#### Alert
```javascript
{
  workspaceId: String (unique, indexed),
  datasetId: ObjectId,
  fileName: String,
  alerts: [Mixed],          // [{ id, type, text, priority }]
  opportunities: [Mixed],   // [{ id, text, impact }]
  churnSummary: Mixed,      // { highCount, mediumCount, lowCount, revenueAtRisk, highRiskRatio }
  generatedAt: Date
}
```

#### Recommendation
```javascript
{
  workspaceId: String (unique, indexed),
  datasetId: ObjectId,
  fileName: String,
  recommendations: [Mixed], // [{ customer, purchased[], recommended, reason }]
  generatedAt: Date
}
```

---

## 7. Report Generation Flow

```
User clicks "Export Report" on Dashboard
       │
       ▼
ExportReportButton receives aiInsights prop
  (the output of generateAIInsights/fetchAndGenerateAIInsights)
       │
       ▼
buildReportData(aiInsights)                    ← src/services/report/reportData.js
  ├── Extracts: BI score, executive insights, comparisons, opportunities, risks, recommendations
  ├── Adds: generation timestamp, data source info
  └── Returns format-agnostic report object
       │
       ▼
downloadMarkdownReport(reportData)             ← src/services/report/markdownExporter.js
  ├── renderReportAsMarkdown(reportData)
  │     ├── Header with title + date + source
  │     ├── BI Score table (overall + 5 sub-scores)
  │     ├── Executive Summary (6 sections)
  │     ├── KPI Comparison table
  │     ├── Opportunities list
  │     ├── Risks list
  │     └── Recommendations list
  │
  ├── Create Blob from Markdown string
  ├── Create object URL
  ├── Trigger browser download (filename: vertexiq-executive-report.md)
  └── Revoke object URL
```

---

## 8. Component Hierarchy

### 8.1 Layout Components

```
App
├── PublicLayout
│   ├── Header (logo + nav links)
│   └── <Outlet /> → LandingPage | LoginPage
│
└── ProtectedLayout
    ├── Sidebar
    │   ├── Logo + brand name
    │   ├── NavLink × 10 (from NAV_ITEMS)
    │   └── Version footer
    ├── Navbar
    │   ├── Mobile menu button
    │   ├── Page title (from NAV_ITEMS match)
    │   ├── Search bar (decorative)
    │   ├── Notification bell (decorative)
    │   ├── Theme toggle (Sun/Moon)
    │   └── Avatar link
    └── <Outlet /> → Page components
```

### 8.2 Dashboard Page Components

```
DashboardPage
├── StatCard × 4 (Revenue, Profit, Growth, Retention)
├── ForecastChart (Recharts AreaChart)
├── ExecutiveSummaryCard
│   ├── Headline
│   ├── Summary
│   ├── Highlights list
│   └── Recommendations list
├── KpiComparisonCard × 4 (Revenue, Orders, Customers, Products)
├── OpportunityPanel
│   └── Opportunity items with score + context
├── RiskPanel
│   └── Risk items with severity badge
├── DecisionFeedItem × 3 (preview from decisionData)
├── ExportReportButton
├── Top Products table
├── Top Customers table
├── Quick Actions list
├── Recent Alerts list
├── Upcoming Risks list
└── Business Opportunities list
```

### 8.3 Reusable UI Components

```
ui/
├── Card          ← Container with border, padding, rounded corners
├── Button        ← Primary (accent bg) | Secondary (bordered)
├── Badge         ← Colored pill: danger | warning | success | accent | neutral
├── StatCard      ← Icon + value + change indicator + label
├── PulseDot      ← Animated green dot
└── AsyncState
    ├── LoadingState   ← Centered spinner + label
    ├── ErrorState     ← Error message + Retry button
    ├── EmptyState     ← Empty message
    └── FallbackBanner ← "Using demo data" warning + Retry
```

---

## 9. Service Hierarchy

### 9.1 Backend Services

```
intelligenceEngine.js (orchestrator)
├── metricsService.js
│   ├── deriveMetrics(rows)
│   └── computeDemandSpikes(rows)
├── churnService.js
│   ├── computeChurnList(rows, refDate)
│   └── churnRiskSummary(churnList)
├── healthScoreService.js
│   └── computeBusinessHealthScore(params)
├── alertsService.js
│   ├── generateSmartAlerts(params)
│   └── detectOpportunities(params)
├── recommendationService.js
│   └── generateRecommendations(rows)
├── insightService.js
│   └── generateInsights(rows, metrics)
└── executiveSummaryService.js
    └── buildExecutiveSummary(params)

intelligencePersistenceService.js (write-side)
├── generateAndPersistIntelligence(workspaceId, dataset)
└── clearPersistedIntelligence(workspaceId)

dataService.js (read-side)
├── getDashboardSnapshot(workspaceId)
├── getBusinessHealthSnapshot(workspaceId)
├── getExecutiveSummarySnapshot(workspaceId)
├── getAlertsSnapshot(workspaceId)
├── getRecommendationsSnapshot(workspaceId)
└── getUploadStatus(workspaceId)

datasetService.js (CRUD)
├── createDataset(workspaceId, fileName, rows)
├── getActiveDataset(workspaceId)
├── listDatasets(workspaceId)
├── getDatasetById(id)
├── deleteDatasetById(id)
└── selectDatasetById(workspaceId, id)
```

### 9.2 Frontend Services

```
apiClient.js                          ← Axios HTTP client (13 methods)

localFallback.js                      ← Offline fallback layer
├── getLocalDashboard()
├── getLocalBusinessHealth()
├── getLocalExecutiveSummary()
├── getLocalAIInsights()
├── getLocalAlerts()
├── getLocalRecommendations()
└── getLocalChurn()

aiInsightEngine.js                    ← Sprint 10A/10B orchestrator
├── generateAIInsights(rows, meta)    ← Pure computation
└── fetchAndGenerateAIInsights()      ← Live-data fetch + compute

trendAnalyzer.js                      ← Trend analysis
├── analyzeRevenueTrend(rows)
├── analyzeOrdersTrend(rows)
├── analyzeCustomerGrowth(rows)
├── analyzeProductGrowth(rows)
└── buildMonthlySeries(rows, valueFn)

opportunityEngine.js                  ← Opportunity detection
├── detectOpportunities(rows, ctx)
└── computeProductMomentum(rows)

riskAnalyzer.js                       ← Risk detection
└── detectRisks(rows, ctx)

businessIntelligenceScore.js          ← BI score (7 dimensions)
└── computeBusinessIntelligenceScore(rows, precomputed)

executiveInsightEngine.js             ← Executive sections
└── generateExecutiveInsights(params)

businessRecommendationEngine.js       ← Strategy recommendations
└── generateBusinessRecommendations(params)

report/reportData.js                  ← Report data shaping
└── buildReportData(aiInsights)

report/markdownExporter.js            ← Markdown renderer
├── renderReportAsMarkdown(report)
└── downloadMarkdownReport(report)

reportExportService.js                ← Re-export wrapper
└── { downloadMarkdownReport, buildReportData }

intelligenceEngine.js                 ← Duplicate of backend (for localFallback)
metricsService.js                     ← Duplicate of backend
churnService.js                       ← Duplicate of backend
healthScoreService.js                 ← Duplicate of backend
alertsService.js                      ← Duplicate of backend
recommendationService.js              ← Duplicate of backend
insightService.js                     ← Duplicate of backend
executiveSummaryService.js            ← Duplicate of backend
```

---

## 10. Folder Hierarchy — Complete

```
vertexiq/
├── backend/
│   ├── config/              ← Database connection, workspace constant
│   ├── controllers/         ← 9 thin controllers (one per resource)
│   ├── data/                ← Demo dataset, static content
│   ├── middleware/           ← Error handler, request logger, validation
│   ├── models/              ← 8 Mongoose schemas (6 active, 2 dead)
│   ├── routes/              ← 10 route files + index.js registrar
│   ├── services/            ← 11 service modules (intelligence + CRUD + persistence)
│   ├── utils/               ← AppError, asyncHandler, dateUtils, logger
│   ├── server.js            ← Express entry point
│   └── package.json
│
├── src/
│   ├── components/
│   │   ├── charts/          ← ForecastChart, HealthTrendChart
│   │   ├── dashboard/       ← DecisionFeedItem, ExecutiveSummaryCard, ExportReportButton,
│   │   │                       KpiComparisonCard, OpportunityPanel, RiskPanel
│   │   ├── landing/         ← AnimatedCounter, DashboardPreview, Footer, TestimonialCard
│   │   ├── settings/        ← DatasetHistory
│   │   └── ui/              ← AsyncState, Badge, Button, Card, PulseDot, StatCard
│   ├── constants/           ← nav.js (NAV_ITEMS, PROFILE_PATH)
│   ├── contexts/            ← DataContext, ThemeContext
│   ├── data/                ← Static/demo data files
│   ├── hooks/               ← useAppData, useBackendResource, useMediaQuery, useTheme
│   ├── layouts/             ← Navbar, ProtectedLayout, PublicLayout, Sidebar
│   ├── pages/               ← 9 page components
│   ├── services/            ← API client, intelligence engines, report pipeline, local fallback
│   │   └── report/          ← markdownExporter, reportData
│   ├── styles/              ← index.css (design tokens + Tailwind v4)
│   ├── utils/               ← aiConfidence, cn, comparePeriods, csvParser, dateUtils, format
│   ├── App.jsx              ← Route tree
│   └── main.jsx             ← React root with providers
│
├── docs/                    ← Project documentation
├── public/                  ← Static assets (favicon, icons, sample CSV)
├── index.html               ← Vite HTML shell
├── vite.config.js           ← Build configuration
├── package.json             ← Frontend dependencies
├── vercel.json              ← Deployment rewrite rules
├── .env.example             ← Environment variable template
├── .gitignore
├── .oxlintrc.json           ← Linter configuration
├── DEVLOG.md
├── README.md
└── LICENSE                  ← MIT
```
