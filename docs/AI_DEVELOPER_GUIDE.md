# VertexIQ — AI Developer Guide

> This document is the mandatory reference for any AI assistant working on the VertexIQ codebase. Read this BEFORE making any changes. Every rule here exists because of a past mistake or a deliberate architectural decision. Violating these rules will create rework.

---

## 1. Project Philosophy

VertexIQ is a **rule-based business intelligence platform**. It is not an LLM chatbot. It is not a prediction engine. It is not an analytics dashboard template.

Core principles:

1. **Everything is computed from uploaded data.** No hardcoded insight text. No fake metrics. Every number, alert, score, recommendation, and summary sentence must be dynamically generated from the actual CSV rows.

2. **Transparency over magic.** Every score has a breakdown. Every alert has a reason. Every recommendation has an explanation. The user should always understand *why* the system said something.

3. **Swappability over coupling.** Each intelligence module (metrics, churn, health score, alerts, recommendations, insights, executive summary) is independently replaceable. A future ML model should be able to replace any single module without touching the others or the UI.

4. **Stability over novelty.** Do not redesign what works. Do not refactor for aesthetics. Do not modernize for the sake of modernizing. Change only what the current task requires.

5. **Compute once, read many.** Intelligence is computed at upload time and persisted. Reads are instant snapshot lookups. Never recompute on every GET request.

---

## 2. Architecture Rules

### 2.1 Do Not Change the Architecture

The architecture is settled:

```
CSV Upload → Backend Processing → Intelligence Engine → MongoDB Snapshots → REST API → React Dashboard
```

Do not:
- Add GraphQL
- Add WebSocket unless explicitly tasked
- Add a message queue
- Merge the frontend and backend into one server
- Switch databases
- Switch frameworks

### 2.2 Backend Layering

```
Route → Controller → Service → Model
```

- **Routes** define HTTP method + path. One line per endpoint. Delegate to controllers.
- **Controllers** are thin. They validate input, call service functions, and format the response. No business logic in controllers.
- **Services** contain all business logic. Pure functions where possible.
- **Models** define Mongoose schemas. No business logic in models.

Never put business logic in a controller. Never put database queries in a service that isn't `dataService.js` or `datasetService.js`. Never import Mongoose directly in a controller — go through a service.

### 2.3 Frontend Layering

```
Page → useBackendResource(apiCall, fallback) → apiClient → Backend
                                              ↘ localFallback (if backend unreachable)
```

- **Pages** render UI from data. They do not compute intelligence.
- **Hooks** manage data fetching and state.
- **Services** handle API calls, offline fallback, and client-side computation.
- **Components** are reusable, stateless UI elements.
- **Contexts** manage global state (data version, theme).

Never compute business intelligence inside a page component. Never import Axios directly in a page — use `apiClient.js`. Never manage fetch state manually — use `useBackendResource()`.

### 2.4 Response Contract

Every backend endpoint must return:

```json
{ "success": true, "data": { ... } }
```

or on error:

```json
{ "success": false, "error": "Human-readable message" }
```

The frontend Axios interceptor depends on this shape. Changing it breaks every page.

### 2.5 Workspace Scoping

Every database query must include `workspaceId`. Currently hardcoded to `'demo-workspace'` via `DEFAULT_WORKSPACE_ID` in `backend/config/workspace.js`. When auth is added, this value will be derived from the authenticated user. Never query without workspace scoping.

---

## 3. Coding Conventions

### 3.1 Language and Modules

- JavaScript (not TypeScript) throughout
- ES modules (`import`/`export`) in both frontend and backend
- Backend: `"type": "module"` in `package.json`
- Frontend: Vite resolves `@/` as `src/` — always use `@/` for imports, never relative paths like `../../`

### 3.2 File Naming

| Layer | Convention | Example |
|---|---|---|
| Backend services | camelCase | `metricsService.js` |
| Backend controllers | camelCase | `uploadController.js` |
| Backend models | PascalCase | `Dataset.js` |
| Backend routes | camelCase | `dashboardRoutes.js` |
| Backend middleware | camelCase | `errorHandler.js` |
| Backend utils | camelCase | `asyncHandler.js` |
| Frontend components | PascalCase | `StatCard.jsx` |
| Frontend pages | PascalCase | `DashboardPage.jsx` |
| Frontend services | camelCase | `aiInsightEngine.js` |
| Frontend hooks | camelCase, `use` prefix | `useBackendResource.js` |
| Frontend utils | camelCase | `format.js` |
| Frontend contexts | PascalCase | `DataContext.jsx` |
| Frontend constants | camelCase | `nav.js` |
| Frontend data files | camelCase | `demoOrders.js` |

### 3.3 Export Style

- **Named exports** for all components, services, hooks, and utilities
- **No default exports** except `App.jsx` and the route index (`backend/routes/index.js`)
- One primary export per file. Supporting helpers may be exported if reused elsewhere.

```javascript
// Correct
export function StatCard({ ... }) { ... }
export function deriveMetrics(rows) { ... }

// Wrong
export default function StatCard({ ... }) { ... }
```

### 3.4 Function Style

- Pure functions for all intelligence services (same input → same output)
- `async` functions for anything touching the database or network
- Arrow functions only for inline callbacks, not for exported functions
- Always use `const` for function declarations in data files and utilities

### 3.5 Error Handling

**Backend:**
- Wrap every controller with `asyncHandler()` — never use try/catch in controllers
- Throw `AppError(message, statusCode)` for expected errors (validation, not-found)
- Let unexpected errors propagate to the centralized `errorHandler` middleware

**Frontend:**
- `useBackendResource()` handles all fetch errors automatically
- For user-triggered actions (upload, delete), use try/catch in the event handler and show error via component state
- Distinguish `isNetworkError` (backend unreachable) from API errors (backend responded with failure)

### 3.6 Comments

- Every file starts with a comment explaining what it does and what sprint it was created in
- Architectural decisions are documented inline with rationale (e.g., "Isolated here so a real ML model can replace only this function later")
- TODOs reference future sprint scope (e.g., "Sprint 7 swaps this for a real API call")
- Do not add comments that restate what the code does. Add comments that explain *why*.

---

## 4. Folder Conventions

### 4.1 Where to Put New Files

| If you are adding... | Put it in... |
|---|---|
| A new API endpoint | `backend/routes/` (route), `backend/controllers/` (controller), `backend/services/` (service) |
| A new Mongoose model | `backend/models/` |
| A new backend utility | `backend/utils/` |
| A new backend middleware | `backend/middleware/` |
| A new React page | `src/pages/` |
| A new reusable UI component | `src/components/ui/` |
| A new feature-specific component | `src/components/<feature>/` (e.g., `dashboard/`, `settings/`) |
| A new chart component | `src/components/charts/` |
| A new React hook | `src/hooks/` |
| A new frontend service | `src/services/` |
| A new frontend utility | `src/utils/` |
| A new data/constant file | `src/data/` or `src/constants/` |
| A new context | `src/contexts/` |

### 4.2 Where NOT to Put Files

- Never put files in the root directory (except config files like `vite.config.js`, `package.json`, `index.html`)
- Never create files in `frontend/`, `ml/`, `datasets/`, `notebooks/`, `diagrams/` — these are empty vestigial directories scheduled for deletion
- Never create files in `dist/` — this is build output
- Never put business logic in `src/data/` — that directory is for static content only

### 4.3 Route Registration

When adding a new API endpoint:

1. Create the route file in `backend/routes/`
2. Create the controller in `backend/controllers/`
3. Create or extend the service in `backend/services/`
4. Register the route in `backend/routes/index.js` — this is the ONLY file where routes are mounted
5. Never mount routes directly in `server.js`

### 4.4 Navigation Registration

When adding a new page:

1. Create the page component in `src/pages/`
2. Add the route in `src/App.jsx`
3. Add the nav entry in `src/constants/nav.js`
4. That's it — the sidebar, mobile nav, and navbar breadcrumb all read from `nav.js` automatically

---

## 5. React Conventions

### 5.1 Component Structure

```jsx
// Imports (external libs first, then @/ aliases, then relative)
import { motion } from 'framer-motion'
import { Card } from '@/components/ui/Card'
import { useAppData } from '@/hooks/useAppData'

// Constants (animation variants, style maps, etc.)
const fadeUp = { hidden: { opacity: 0, y: 14 }, show: { opacity: 1, y: 0 } }

// Component (named export, function declaration)
export function MyPage() {
  // hooks first
  // state second
  // derived values third
  // handlers fourth
  // return JSX last
}
```

### 5.2 Data Fetching Pattern

Every page that reads backend data must follow this pattern:

```jsx
import { useAppData } from '@/hooks/useAppData'
import { useBackendResource } from '@/hooks/useBackendResource'
import { api } from '@/services/apiClient'
import { getLocalFallback } from '@/services/localFallback'
import { LoadingState, ErrorState, FallbackBanner } from '@/components/ui/AsyncState'

export function MyPage() {
  const { dataVersion } = useAppData()
  const { data, loading, error, isFallback, retry } = useBackendResource(
    api.getMyEndpoint,
    getLocalMyEndpoint,
    [dataVersion]
  )

  if (loading) return <LoadingState label="Loading..." />
  if (!data) return <ErrorState message={error} onRetry={retry} />

  return (
    <div>
      {isFallback && <FallbackBanner onRetry={retry} />}
      {/* render data */}
    </div>
  )
}
```

Never deviate from this pattern. It ensures consistent loading/error/fallback UX across all pages.

### 5.3 Styling

- Tailwind CSS v4 utility classes for all styling
- CSS custom properties from `src/styles/index.css` for design tokens
- Use `var(--color-*)` for all colors — never hardcode hex values
- Use `dark:` variant for dark mode — never use JavaScript to toggle styles
- Use `cn()` utility (from `src/utils/cn.js`) to conditionally join class names

### 5.4 Animation

- Framer Motion for all animations
- Use the `fadeUp` variant pattern for page section entrances
- Stagger with incremental `delay` values (0.05s intervals)
- Hover effects: `hover:shadow-lg`, `hover:-translate-y-0.5`
- Keep animations subtle — under 0.5s duration

### 5.5 Do Not

- Do not use `useEffect` for data fetching — use `useBackendResource`
- Do not use `useState` to cache API data — let `useBackendResource` manage it
- Do not use inline styles — use Tailwind classes
- Do not create new context providers without strong justification
- Do not use `default` exports for components

---

## 6. Backend Conventions

### 6.1 Adding a New Endpoint

Follow this exact sequence:

```
1. backend/services/myService.js     ← Business logic (pure function if possible)
2. backend/controllers/myController.js ← Thin wrapper: call service, format response
3. backend/routes/myRoutes.js         ← Define method + path
4. backend/routes/index.js            ← Register: router.use('/my-route', myRoutes)
```

### 6.2 Controller Template

```javascript
import { asyncHandler } from '../utils/asyncHandler.js'
import { myServiceFunction } from '../services/myService.js'
import { DEFAULT_WORKSPACE_ID } from '../config/workspace.js'

export const getMyData = asyncHandler(async (req, res) => {
  const data = await myServiceFunction(DEFAULT_WORKSPACE_ID)
  res.json({ success: true, data })
})
```

### 6.3 Route Template

```javascript
import { Router } from 'express'
import { getMyData } from '../controllers/myController.js'

const router = Router()
router.get('/', getMyData)

export default router
```

### 6.4 Model Conventions

- One model per file in `backend/models/`
- PascalCase filename matching the model name
- Always include `workspaceId` with index
- Use `Mixed` type for flexible sub-document shapes owned by services
- Add compound indexes for common query patterns

### 6.5 Do Not

- Do not add `console.log` — use `logger.info()` / `logger.error()` from `backend/utils/logger.js`
- Do not import models directly in controllers — go through services
- Do not skip `asyncHandler` wrapping — unhandled rejections will crash the server
- Do not add new npm dependencies without strong justification

---

## 7. Business Intelligence Conventions

### 7.1 Intelligence Module Pattern

Every intelligence module follows this pattern:

```javascript
// Pure function: rows in, insight out. No side effects, no database, no network.
export function computeSomething(rows, optionalConfig) {
  // 1. Filter/clean input rows
  // 2. Aggregate/compute
  // 3. Return structured result
}
```

### 7.2 Adding a New Intelligence Module

1. Create the service file in `backend/services/`
2. Make it a pure function (same input → same output)
3. Import and call it from `backend/services/intelligenceEngine.js`
4. Add the result to the `computeIntelligence()` return object
5. Persist the result in `backend/services/intelligencePersistenceService.js`
6. Create a model if needed, or extend an existing snapshot
7. Create a read function in `backend/services/dataService.js`
8. Create a controller and route for the API endpoint
9. Add the API method to `src/services/apiClient.js`
10. Add a local fallback function to `src/services/localFallback.js`
11. Connect the page using `useBackendResource()`

### 7.3 Rules for Intelligence Code

- **Never hardcode insight text.** Every sentence must be templated from computed values.
- **Never duplicate computation.** If `metricsService` already computes something, import and reuse it — don't recompute.
- **Always include explanation.** Every alert needs a `reason`. Every recommendation needs an `explanation`. Every score needs a `breakdown`.
- **Keep modules independently swappable.** A future ML model should be able to replace ONE module (e.g., `churnService.js`) without any other module or any page needing to change.
- **Document assumptions.** If you use a hardcoded threshold (e.g., 60 days for high churn risk), add a comment explaining the assumption.

### 7.4 Existing Hardcoded Assumptions

These are documented here so future developers don't inadvertently add conflicting assumptions:

| Assumption | Value | Location |
|---|---|---|
| Profit margin | 32% of revenue | `intelligencePersistenceService.js:72`, `localFallback.js:19` |
| Churn: Low risk | < 30 days inactive | `churnService.js:7` |
| Churn: Medium risk | 30–60 days inactive | `churnService.js:8` |
| Churn: High risk | 60+ days inactive | `churnService.js:9` |
| Demand spike threshold | ≥ 30% MoM unit growth | `metricsService.js:96` |
| Revenue decline alert | ≤ -10% MoM | `alertsService.js:19` |
| Revenue growth alert | ≥ +15% MoM | `alertsService.js:28` |
| Concentration risk | Top customer ≥ 20% of revenue | `alertsService.js:50` |
| Product dependency | Top product ≥ 30% of revenue | `healthScoreService.js:67` |
| Health score weights | RevGrowth 30%, CustGrowth 15%, Inactivity 20%, Repeat 15%, Concentration 10%, ProductDep 10% | `healthScoreService.js:4-11` |
| BI score risk penalties | Critical 30, High 20, Medium 10, Low 5 | `businessIntelligenceScore.js:22` |
| Forecast method | Naïve linear projection (last 2 months) | `metricsService.js:43-55` |
| Operational health proxy | Order-volume trend | `businessIntelligenceScore.js:70` |

---

## 8. Report Generation Conventions

### 8.1 Report Pipeline

```
AI Insights Data → buildReportData() → renderAs[Format]() → download
```

- `buildReportData()` in `src/services/report/reportData.js` shapes data into a format-agnostic object
- Format-specific renderers consume that object:
  - `renderReportAsMarkdown()` in `src/services/report/markdownExporter.js`
  - Future: `renderReportAsPdf()` in `src/services/report/pdfExporter.js`
- `downloadMarkdownReport()` triggers the browser download

### 8.2 Adding a New Report Format

1. Create `src/services/report/[format]Exporter.js`
2. Export a `render` function that takes the `buildReportData()` output
3. Export a `download` function that triggers the browser download
4. Re-export from `src/services/reportExportService.js`
5. Add format option to `ExportReportButton.jsx`
6. Do NOT modify `reportData.js` — the data shape is format-agnostic

### 8.3 Report Content

Every report must include (at minimum):
1. Generation timestamp and data source (demo vs. filename)
2. Business Intelligence Score with sub-scores
3. Executive Summary sections
4. KPI Comparison table
5. Opportunities list
6. Risks list
7. Recommendations list

---

## 9. Things AI Must NEVER Do

### 9.1 Never Redesign the UI

The UI design is settled. Do not:
- Change the color palette
- Change the layout grid
- Change the sidebar width or behavior
- Change the card component design
- Change the animation patterns
- Add new fonts
- Switch from Tailwind to another CSS framework
- Add a CSS-in-JS library

### 9.2 Never Rewrite Working Modules

If a file is working correctly, do not rewrite it. This includes:
- Refactoring for "cleaner" code
- Splitting a file that isn't too large
- Renaming variables for style preference
- Changing import order
- Adding TypeScript types to existing JavaScript files
- Converting function declarations to arrow functions or vice versa

### 9.3 Never Duplicate Business Logic

The intelligence engine already has modules for metrics, churn, health score, alerts, recommendations, insights, and executive summary. If you need a computed value that already exists:
- Import it from the existing module
- Pass it as a parameter to your new function
- Do NOT recompute it

### 9.4 Never Change Architecture Unnecessarily

Do not:
- Add new libraries without explicit approval
- Change the data flow direction
- Add middleware without explicit need
- Create new React contexts without strong justification
- Move files between directories without explicit instruction
- Change the API response contract

### 9.5 Never Skip Inspection

Before editing ANY file:
1. Read the current file content completely
2. Understand what it does and why
3. Check what imports it and what it imports
4. Identify the minimum change needed
5. Only then make the edit

### 9.6 Never Break Backward Compatibility

- Do not change function signatures that other files depend on
- Do not change the shape of objects returned by services
- Do not rename exports without updating all importers
- Do not change API endpoint paths without updating the frontend `apiClient.js`
- Do not change the localStorage key format without adding migration code

### 9.7 Never Generate Partial Files

When creating a new file, generate the COMPLETE file. Not a snippet. Not a skeleton. Not "add this to the existing file." The complete, working, ready-to-save file.

When editing an existing file, generate the COMPLETE edited file, or clearly specify the exact lines to change. Never say "update the import section" without showing the exact new imports.

### 9.8 Never Continue Without Verification

After every change:
1. Verify the build still works (`npm run build` or `npm run dev`)
2. Verify no import errors
3. Verify no runtime errors on the affected pages
4. Stop and report results before moving to the next task

### 9.9 Never Auto-Continue

After completing one task:
1. Report what was done
2. Report verification results
3. STOP
4. Wait for explicit approval before starting the next task

---

## 10. How Future Sprint Work Should Be Performed

### 10.1 Before Starting Any Sprint Task

1. Read `docs/PROJECT_CONTEXT.md` for architecture overview
2. Read `docs/PROJECT_MEMORY.md` for sprint history and current status
3. Read THIS document for conventions and rules
4. Read `docs/SYSTEM_OVERVIEW.md` for data flow and API reference
5. Inspect every file you plan to modify BEFORE writing code

### 10.2 Task Execution Workflow

```
1. ANNOUNCE the task
   - Which files will change
   - Why each file needs to change
   - What will NOT change

2. WAIT for approval

3. INSPECT all affected files
   - Read current content
   - Verify assumptions
   - Check for dependencies

4. IMPLEMENT the change
   - Generate complete files (not snippets)
   - Modify minimum number of files
   - Preserve all existing comments and docstrings
   - Maintain existing code style

5. VERIFY
   - Check imports resolve
   - Check build succeeds
   - Check affected pages render

6. REPORT results

7. STOP and wait for next task
```

### 10.3 Adding a New Page (End-to-End)

1. If the page needs backend data:
   - Create service function in `backend/services/`
   - Create controller in `backend/controllers/`
   - Create route in `backend/routes/`
   - Register route in `backend/routes/index.js`
   - Add API method to `src/services/apiClient.js`
   - Add fallback function to `src/services/localFallback.js`

2. Create the page component in `src/pages/`:
   - Use `useBackendResource()` for data fetching
   - Follow the loading → error → data render pattern
   - Use existing UI components (Card, Badge, StatCard, etc.)

3. Register the page:
   - Add route in `src/App.jsx`
   - Add nav entry in `src/constants/nav.js` with `status: 'live'`

4. Verify:
   - Page renders with demo data (backend not running)
   - Page renders with backend data (backend running)
   - Sidebar shows correct label and icon
   - Dark mode works

### 10.4 Modifying an Existing Intelligence Module

1. Inspect the module AND every file that imports it
2. Make the change
3. Verify the return shape hasn't changed (or update all consumers if it has)
4. Verify the backend persistence service still works with the new shape
5. Verify the frontend fallback still returns the same shape
6. Verify every page that consumes this data still renders correctly

### 10.5 Documentation Updates

After completing a sprint:
1. Update `docs/PROJECT_MEMORY.md` with the new sprint entry
2. Update `docs/PROJECT_CONTEXT.md` if architecture changed
3. Update `docs/SPRINT_HISTORY.md` with the sprint summary
4. Do NOT update this file (`AI_DEVELOPER_GUIDE.md`) unless conventions genuinely changed

---

## 11. Quick Reference: Required CSV Schema

Every uploaded CSV must contain these columns (case-sensitive):

| Column | Type | Description |
|---|---|---|
| `customer_name` | String | Customer identifier |
| `product_name` | String | Product identifier |
| `order_value` | Number | Transaction amount |
| `order_date` | Date | Transaction date (any parseable format) |

Additional columns are ignored. Missing required columns trigger a validation error. Empty files (header only, no data rows) trigger a distinct error.

---

## 12. Quick Reference: Environment Variables

### Frontend (`.env` in project root)
```
VITE_API_BASE_URL=http://localhost:5000/api
```

### Backend (`backend/.env`)
```
PORT=5000
MONGODB_URI=<connection_string>
NODE_ENV=development
CORS_ORIGIN=http://localhost:5173
```

---

## 13. Quick Reference: Key File Locations

| What you're looking for | File |
|---|---|
| All API endpoints | `backend/routes/index.js` |
| Intelligence orchestrator | `backend/services/intelligenceEngine.js` |
| Intelligence persistence | `backend/services/intelligencePersistenceService.js` |
| Read-side data service | `backend/services/dataService.js` |
| Frontend API client | `src/services/apiClient.js` |
| Frontend offline fallback | `src/services/localFallback.js` |
| Frontend data fetching hook | `src/hooks/useBackendResource.js` |
| Navigation items | `src/constants/nav.js` |
| Route tree | `src/App.jsx` |
| Design tokens | `src/styles/index.css` |
| Demo dataset | `src/data/demoOrders.js` and `backend/data/demoOrders.js` |
| Report data builder | `src/services/report/reportData.js` |
| Report renderer | `src/services/report/markdownExporter.js` |
| CSV parser + validator | `src/utils/csvParser.js` |
