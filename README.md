# VertexIQ

**AI-Powered Business Intelligence Platform**

VertexIQ converts a company's raw sales CSV into executive-ready business insights — revenue analysis, growth tracking, customer behaviour patterns, product performance, health scoring, risk detection, opportunity identification, and actionable recommendations — all computed transparently through rule-based intelligence. No LLMs. No black boxes. Every number is derived from your data with full explainability.

---

## Problem Statement

Small and mid-size business owners generate sales data daily but lack the tools to extract actionable intelligence from it. Traditional BI platforms are expensive, complex, and opaque. Spreadsheets don't scale. Most analytics dashboards show charts without telling you **what to do next**.

Business owners need answers to:

- Is my revenue growing or declining, and why?
- Which customers am I about to lose?
- Which products should I recommend to which customers?
- What is the overall health of my business right now?
- What are my biggest risks and opportunities?
- What should I prioritize this week?

## Solution

VertexIQ is a full-stack Business Intelligence platform that answers all of the above from a single CSV upload. It runs a complete rule-based intelligence pipeline — metrics derivation, churn prediction, health scoring, alert generation, opportunity detection, risk analysis, product recommendations, and executive summary composition — and presents everything through an interactive dashboard with dark mode, export capabilities, and offline fallback support.

**Upload a CSV → Get a complete business intelligence report in seconds.**

---

## Key Features

### CSV Upload & Validation
Upload any sales CSV with columns `customer_name`, `product_name`, `order_value`, and `order_date`. VertexIQ validates the file structure, previews the first 10 rows, and processes the data on confirmation. Empty files and missing columns are caught with clear error messages.

### Executive Dashboard
A comprehensive command center displaying KPI cards (revenue, profit, customer growth, retention rate), a sales forecast chart, top products and customers, smart alerts, business opportunities, and quick action links — all computed from your uploaded data.

### Business Health Score
A composite health score (0–100) computed from six weighted dimensions: Revenue Growth (30%), Customer Growth (15%), Customer Retention (20%), Repeat Purchase Rate (15%), Customer Concentration Risk (10%), and Product Dependency (10%). Each component includes a status indicator and a natural language explanation of what it means.

### AI Insight Engine
A client-side intelligence layer that performs multi-metric trend analysis (revenue, orders, customers, products), computes trend direction and confidence levels, and produces a structured executive summary with a dynamic headline, key highlights, and prioritized recommendations — every sentence generated from computed values, never hardcoded.

### Business Intelligence Score
A seven-dimension weighted composite score covering Revenue Growth, Customer Growth, Customer Retention, Product Performance, Revenue Stability, Risk Exposure, and Operational Health. Provides an overall score plus five sub-scores with a detailed breakdown table.

### KPI Period Comparison
Side-by-side comparison of current vs. previous period performance for revenue, orders, customers, and product variety — with absolute values, deltas, and percentage changes.

### Opportunity Detection
Scored opportunity identification covering product momentum signals, demand spikes, cross-sell potential, and upsell candidates. Each opportunity includes a title, reasoning, priority level, and numerical score.

### Risk Detection
Multi-type risk analysis covering revenue decline, customer concentration, churn exposure, and product dependency. Each risk includes a type classification, severity level (Critical/High/Medium/Low), and description.

### Churn Prediction
Rule-based customer churn classification: customers inactive for <30 days are Low risk, 30–60 days are Medium risk, and 60+ days are High risk. Includes a summary dashboard with risk counts and revenue-at-risk calculations.

### Product Recommendations
Popularity-gap algorithm that identifies, for each customer, products they haven't purchased yet ranked by global popularity across all customers. Returns personalized recommendations with explanations.

### Executive Report Export
One-click download of a complete Markdown executive report containing the BI score table, executive summary (overview, key wins, key risks, growth opportunities, recommendations, next steps), KPI comparison table, opportunities list, risks list, and recommendations — with generation timestamp and data source attribution.

### Dataset History & Multi-Dataset Support
Upload multiple CSV files and switch between them at any time. Each dataset is stored with metadata. Selecting a dataset re-runs the full intelligence pipeline and updates every page instantly.

### Dark Mode
Full dark/light theme support with system preference detection, manual toggle, and persistent preference via localStorage.

### Offline Fallback
Every data-driven page works without a backend connection. When the server is unreachable, VertexIQ automatically falls back to client-side computation on a built-in demo dataset, displaying a non-intrusive banner so the user always knows the data source.

---

## Screenshots

> Screenshots will be added here.

<!--
![Dashboard](screenshots/dashboard.png)
![Business Health](screenshots/business-health.png)
![Landing Page](screenshots/landing.png)
-->

---

## Tech Stack

### Frontend
| Technology | Purpose |
|---|---|
| React 19 | UI framework |
| Vite 8 | Build tool and dev server |
| Tailwind CSS v4 | Utility-first styling |
| Framer Motion | Animations and transitions |
| Recharts | Data visualization (charts) |
| React Router v7 | Client-side routing |
| Axios | HTTP client |
| PapaParse | CSV parsing |
| React Hook Form | Form validation |
| Lucide React | Icon library |

### Backend
| Technology | Purpose |
|---|---|
| Node.js | Runtime |
| Express | Web framework |
| Mongoose | MongoDB ODM |
| MongoDB | Database |
| dotenv | Environment configuration |
| cors | Cross-origin resource sharing |

### DevOps
| Technology | Purpose |
|---|---|
| Vercel | Frontend deployment (SPA) |
| Render | Backend deployment (Node.js) |
| OxLint | Code linting |
| Git | Version control |

---

## Architecture Overview

VertexIQ follows a **compute-once, read-many** architecture. When a CSV is uploaded, the backend runs the entire intelligence pipeline once and persists every derived artifact (metrics, health score, alerts, recommendations, insights, executive summary) as MongoDB snapshots. Every subsequent read is an instant snapshot lookup — nothing is recomputed.

```
┌──────────────────────────────────────────────────────┐
│                   FRONTEND (React)                   │
│  Vite 8 · Tailwind CSS v4 · Framer Motion · Recharts │
│  Deployed to: Vercel                                  │
└────────────────────────┬─────────────────────────────┘
                         │ REST API (Axios)
                         ▼
┌──────────────────────────────────────────────────────┐
│                   BACKEND (Express)                   │
│  Intelligence Engine · 14 API Endpoints               │
│  Deployed to: Render                                  │
└────────────────────────┬─────────────────────────────┘
                         │ Mongoose ODM
                         ▼
┌──────────────────────────────────────────────────────┐
│                     MONGODB                           │
│  datasets · dashboardmetrics · businesshealthsnaps    │
│  businessinsights · alerts · recommendations          │
└──────────────────────────────────────────────────────┘
```

### Two Intelligence Layers

| Layer | Runs On | Persisted | Powers |
|---|---|---|---|
| Backend Intelligence Engine | Server (on upload) | Yes (MongoDB) | Dashboard KPIs, Business Health, Alerts, Product Recommendations |
| Client-side AI Insight Engine | Browser (on page load) | No | Executive Summary, BI Score, KPI Comparison, Opportunities, Risks, Report Export |

---

## Folder Structure

```
vertexiq/
├── backend/
│   ├── config/              # Database connection, workspace config
│   ├── controllers/         # 9 request handlers
│   ├── data/                # Demo dataset, static content
│   ├── middleware/           # Error handling, logging, validation
│   ├── models/              # 6 Mongoose schemas
│   ├── routes/              # 10 route modules + central registrar
│   ├── services/            # 11 business logic modules
│   ├── utils/               # Error class, async handler, logger, date utils
│   ├── server.js            # Express entry point
│   └── package.json
│
├── src/
│   ├── components/
│   │   ├── charts/          # ForecastChart, HealthTrendChart
│   │   ├── dashboard/       # ExecutiveSummaryCard, KpiComparisonCard, OpportunityPanel,
│   │   │                    #   RiskPanel, ExportReportButton, DecisionFeedItem
│   │   ├── landing/         # AnimatedCounter, DashboardPreview, Footer, TestimonialCard
│   │   ├── settings/        # DatasetHistory
│   │   └── ui/              # Card, Button, Badge, StatCard, PulseDot, AsyncState
│   ├── constants/           # Navigation items (single source of truth)
│   ├── contexts/            # DataContext, ThemeContext
│   ├── data/                # Demo orders, landing content, static data
│   ├── hooks/               # useBackendResource, useAppData, useTheme, useMediaQuery
│   ├── layouts/             # Sidebar, Navbar, ProtectedLayout, PublicLayout
│   ├── pages/               # 9 page components
│   ├── services/            # API client, intelligence engines, report pipeline, fallback
│   │   └── report/          # Markdown exporter, report data shaper
│   ├── styles/              # CSS design tokens + Tailwind v4
│   ├── utils/               # CSV parser, formatters, comparisons, confidence
│   ├── App.jsx              # Route tree
│   └── main.jsx             # React root with providers
│
├── docs/                    # Project documentation
├── public/                  # Favicon, icons, sample CSV
├── index.html               # Vite HTML shell
├── vite.config.js           # Build config with React + Tailwind plugins
├── vercel.json              # SPA rewrite rules for Vercel
├── package.json             # Frontend dependencies
├── .gitignore
├── LICENSE                  # MIT
└── README.md
```

---

## Data Flow

### Upload Flow
```
CSV File → PapaParse (client) → Validate columns → Preview rows
  → POST /api/upload { fileName, rows }
    → Create Dataset (MongoDB)
    → Run Intelligence Engine (7 modules)
    → Persist 5 snapshot documents
  → Bump dataVersion → All pages refetch
```

### Read Flow
```
Page mounts → useBackendResource(apiCall, fallback, [dataVersion])
  → GET /api/[resource]
    → Read snapshot from MongoDB → Return
  → If backend unreachable:
    → Run intelligence on demo data client-side → Show fallback banner
```

### Intelligence Pipeline
```
computeIntelligence(rows)
  ├── deriveMetrics()          → Revenue, customers, orders, forecasts, trends
  ├── computeChurnList()       → Per-customer risk classification
  ├── computeHealthScore()     → 6-component weighted composite (0–100)
  ├── generateSmartAlerts()    → Prioritized danger/warning alerts
  ├── detectOpportunities()    → Growth, upsell, cross-sell signals
  ├── generateRecommendations()→ Per-customer product suggestions
  ├── generateInsights()       → Key business insights
  └── buildExecutiveSummary()  → Plain-English executive prose
```

---

## Installation

### Prerequisites

- **Node.js** v18 or higher
- **MongoDB** instance (local or [MongoDB Atlas](https://www.mongodb.com/atlas))
- **Git**

### Clone the Repository

```bash
git clone https://github.com/jashdesai24/VertexIQ.git
cd VertexIQ/vertexiq
```

### Install Dependencies

```bash
# Frontend dependencies
npm install

# Backend dependencies
cd backend
npm install
cd ..
```

---

## Environment Variables

### Frontend (`.env` in project root)

```env
VITE_API_BASE_URL=http://localhost:5000/api
```

### Backend (`backend/.env`)

```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/vertexiq
NODE_ENV=development
CORS_ORIGIN=http://localhost:5173
```

> **Note:** `CORS_ORIGIN` supports a comma-separated list of origins for production deployments (e.g., `https://vertexiq.vercel.app,https://vertexiq-preview.vercel.app`).

---

## Running Locally

Start both the frontend and backend simultaneously:

```bash
# Terminal 1 — Backend
cd backend
npm run dev
# Express server starts on http://localhost:5000

# Terminal 2 — Frontend
npm run dev
# Vite dev server starts on http://localhost:5173
```

Open [http://localhost:5173](http://localhost:5173) in your browser.

### Quick Test

1. Click **Log In** (no credentials required)
2. Navigate to **Settings**
3. Upload the included `public/sample-orders.csv`
4. Return to the **Dashboard** — all metrics, charts, and insights update live

---

## Production Build

```bash
# Build frontend
npm run build
# Output: dist/

# Backend runs directly with Node.js (no build step)
node backend/server.js
```

---

## Deployment

### Frontend → Vercel

The project includes a `vercel.json` with SPA rewrite rules. Deploy directly from GitHub:

1. Connect your GitHub repository to [Vercel](https://vercel.com)
2. Set the **Root Directory** to `vertexiq`
3. Add environment variable: `VITE_API_BASE_URL=https://your-backend.onrender.com/api`
4. Deploy

### Backend → Render

1. Create a new **Web Service** on [Render](https://render.com)
2. Set the **Root Directory** to `vertexiq/backend`
3. Set **Build Command** to `npm install`
4. Set **Start Command** to `node server.js`
5. Add environment variables: `MONGODB_URI`, `PORT`, `NODE_ENV=production`, `CORS_ORIGIN`
6. Deploy

---

## Current Project Status

| Area | Status |
|---|---|
| Landing Page | ✅ Complete |
| Dashboard | ✅ Complete (KPIs, forecast, health score, alerts, opportunities, risks, executive summary, export) |
| Business Health | ✅ Complete (score, breakdown, explanation, trend chart) |
| Churn Prediction | ✅ Complete (risk table, summary cards) |
| Product Recommendations | ✅ Complete (per-customer cards) |
| Decision Center | ✅ Complete (filterable decision feed) |
| Settings & Upload | ✅ Complete (CSV upload, preview, dataset history, select, delete) |
| Backend API | ✅ Complete (14 endpoints, error handling, validation) |
| Intelligence Engine | ✅ Complete (7 backend modules + 7 client-side modules) |
| Report Export | ✅ Markdown export complete |
| Dark Mode | ✅ Complete with persistence |
| Offline Fallback | ✅ Complete for all data pages |
| Deployment | ✅ Configured for Vercel + Render |

---

## Future Improvements

- PDF report export
- JWT authentication and multi-user workspaces
- Customer Analytics page with segmentation
- Sales Forecast page with confidence intervals
- Review Sentiment analysis
- Historical health score trend tracking
- Unit and integration tests
- CI/CD pipeline
- Rate limiting and input size validation
- Real-time updates via WebSocket

---

## Why VertexIQ

Most portfolio projects show a static dashboard with hardcoded data. VertexIQ is different:

- **Every number is real.** Upload your own CSV — every metric, score, alert, recommendation, and summary sentence is dynamically computed from your data.
- **Full-stack engineering.** React frontend, Express API, MongoDB persistence, Mongoose ODM, CSV parsing, rule-based intelligence engine, report generation pipeline — built end-to-end.
- **Production architecture.** Compute-once-read-many pattern, offline fallback, centralized error handling, workspace scoping, environment-based CORS, deployment configs.
- **Transparent intelligence.** No LLMs, no black boxes. Every score has a breakdown. Every alert has a reason. Every recommendation has an explanation.
- **Real data flow.** CSV → parse → validate → persist → compute → snapshot → serve → render → export. Not a dashboard template with `data.json`.

---

## License

MIT License — Jash Desai, 2026

See [LICENSE](LICENSE) for details.
