# Cortex Autobill — Frontend

Admin dashboard for the Cortex Autobill platform. A React SPA used by ISP administrators to manage PPPoE subscribers, monitor payments, configure packages, and track billing cycles. A separate superadmin view provides platform-level tenant and system management.

---

## Table of Contents

- [Overview](#overview)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Prerequisites](#prerequisites)
- [Local Development](#local-development)
- [Environment Variables](#environment-variables)
- [Routing & Access Control](#routing--access-control)
- [State & Context](#state--context)
- [API Layer](#api-layer)
- [Tier System](#tier-system)
- [Build & Deployment](#build--deployment)
- [Key Docs](#key-docs)

---

## Overview

Two distinct user roles share the same app:

- **Admin** — ISP staff managing their tenant's clients, payments, packages, subscriptions, and SMS
- **Superadmin** — Platform operator managing all tenants, viewing platform analytics, monitoring queue health

The app connects to `cortex-backend` over a versioned REST API (`/v1/*`). Authentication uses a short-lived JWT access token (localStorage) and a long-lived httpOnly refresh cookie handled transparently by an Axios interceptor.

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Framework | React 19, TypeScript |
| Build tool | Vite 6 |
| Styling | Tailwind CSS 4 |
| Routing | React Router v7 |
| HTTP | Axios (with proactive refresh interceptor) |
| Charts | Recharts |
| Icons | Lucide React |
| Toasts | react-hot-toast |
| Utilities | date-fns |
| Analytics | Vercel Analytics + Speed Insights |
| Hosting | Vercel |

---

## Project Structure

```
cortex-frontend/src/
  main.tsx                 — Entry point
  App.tsx                  — Context providers + full route tree
  api/
    axios.ts               — Axios instance, proactive token refresh interceptor
  context/
    AuthContext.tsx         — User session, localStorage token storage
    TierContext.tsx         — Subscription tier + feature flags
    NotificationContext.tsx — 30-second polling, toast on urgent notifications
    ThemeContext.tsx        — Light/dark mode, system preference fallback
    LayoutContext.tsx       — Sidebar open/closed state
  routes/
    ProtectedRoute.tsx      — RBAC guard (requireAdmin / requireSuperAdmin props)
  layout/
    DashboardLayout.tsx     — Authenticated shell (sidebar + navbar)
  pages/
    admin/                  — 12 admin pages (Dashboard, Clients, Packages, …)
    superadmin/             — 9 superadmin pages (Tenants, SystemHealth, …)
  services/
    admin/                  — One service file per admin API domain
    superadmin/             — One service file per superadmin API domain
    notification.service.ts
  hooks/
    useForm.ts              — Controlled form state + validation
    usePagination.ts        — Page/limit state
    useSearch.ts            — Search with dot-notation key support
    useSorting.ts           — Column sort state
    useModal.ts             — Open/close state helpers
    useToast.ts             — Toast queue
  components/
    ui/                     — Primitive components (Button, Card, Modal, Table, Badge, …)
    TierGate.tsx            — Feature-flag gate: renders upgrade prompt for locked features
    NotificationBell.tsx    — Header notification badge
    UnpaidBillingBanner.tsx — Persistent banner when tenant has unpaid cycles
  utils/
    tierConfig.ts           — Frontend mirror of backend tier config
    formatters.ts           — Currency, date, and status formatters
    statusHelpers.ts        — Status → colour/label mappings
  types/                    — TypeScript interfaces (models, API responses, components)
```

---

## Prerequisites

- Node.js 18+
- A running instance of `cortex-backend` (see the backend README)

---

## Local Development

```bash
# 1. Install dependencies
npm install

# 2. Start the dev server
npm run dev
```

The app starts at `http://localhost:5173`. In development, Vite proxies all `/v1/*` requests to `http://localhost:5000`, so no CORS configuration is needed.

```ts
// vite.config.mts — proxy config
proxy: {
  '/v1': { target: 'http://localhost:5000', changeOrigin: true }
}
```

The backend must be running locally for API calls to work. Log in with the superadmin credentials created during backend bootstrap.

---

## Environment Variables

Create a `.env` file in `cortex-frontend/`:

| Variable | Required | Description |
|----------|----------|-------------|
| `VITE_API_URL` | Production only | Full backend URL, e.g. `https://api.cortexautobill.com/v1`. In development the Vite proxy is used instead. |

---

## Routing & Access Control

All authenticated routes are wrapped in `<ProtectedRoute>`. The component checks the `AuthContext` user and redirects to `/login` if unauthenticated.

```tsx
<ProtectedRoute requireAdmin>      {/* ADMIN or SUPER_ADMIN */}
<ProtectedRoute requireSuperAdmin> {/* SUPER_ADMIN only */}
```

### Public routes

| Path | Page |
|------|------|
| `/` | Landing / home |
| `/login` | OTP login |
| `/forgot-password` | Password reset request |
| `/reset-password` | Password reset confirm |

### Admin routes (`/admin/*`, requires `ADMIN` or `SUPER_ADMIN`)

| Path | Page |
|------|------|
| `/admin/dashboard` | KPIs, recent payments, active clients |
| `/admin/clients` | Client list, create, edit, delete |
| `/admin/packages` | Package management |
| `/admin/transactions` | Payment list, manual payment entry |
| `/admin/subscriptions` | Subscription list, manual activation |
| `/admin/credit-ledger` | Per-client credit history |
| `/admin/sms` | Templates, campaigns, bulk send |
| `/admin/account` | Account info, billing cycles |
| `/admin/mikrotik` | Router connection test |
| `/admin/activity-logs` | Audit log viewer |

### Superadmin routes (`/superadmin/*`, requires `SUPER_ADMIN`)

| Path | Page |
|------|------|
| `/superadmin/dashboard` | Platform KPIs |
| `/superadmin/tenants` | Tenant list, create, tier/status management |
| `/superadmin/billing` | Platform-wide billing overview, mark-paid |
| `/superadmin/analytics` | Platform-wide analytics |
| `/superadmin/audit-logs` | Global audit log |
| `/superadmin/system-health` | Service status |
| `/superadmin/job-queues` | BullMQ Board (iframe) |

---

## State & Context

Context providers are nested in this order in `App.tsx`:

```
ThemeProvider
  AuthProvider            — stores accessToken in localStorage
    TierProvider          — fetches tenant tier via billing service
      NotificationProvider — polls /notifications/count every 30s
        LayoutProvider
          BrowserRouter
```

### AuthContext

- `user` — `{ id, username, email, role }` — `null` when unauthenticated
- `accessToken` — stored in `localStorage` (key: `cortex_token`)
- `login(token, user)` / `logout()` — set or clear session
- `legalAccepted` — tracks whether tenant has accepted the current legal documents

### TierContext

- `tier` — `'basic' | 'pro' | 'enterprise'`
- `hasFeature(feature)` — boolean feature flag check
- Fetches via `billingService.getAccountInfo()` after login

### NotificationContext

- `unreadCount` — polled from `GET /v1/notifications/count` every 30s
- `notifications` — latest notification list
- Urgent notification types (e.g. `PAYMENT_STUCK`) trigger a `react-hot-toast` automatically

---

## API Layer

All API calls go through the shared Axios instance in `src/api/axios.ts`.

### Proactive token refresh

The interceptor decodes the stored access token on every request. If the token expires within **30 seconds**, it proactively calls `POST /v1/auth/refresh` before dispatching the request. Concurrent requests during a refresh are queued and replayed with the new token after it resolves.

```
Request →
  token exp > 30s away  → send immediately
  token exp ≤ 30s away  → refresh first, then send
  refresh fails         → logout, redirect to /login
```

### Service layer

Each API domain has its own service file. Services call the Axios instance and return typed responses.

```
services/admin/
  client.service.ts        — GET/POST/PATCH/DELETE /v1/clients
  transaction.service.ts   — GET/POST /v1/payments
  subscription.service.ts  — GET/POST /v1/subscriptions
  billing.service.ts       — GET /v1/account/billing/*
  package.service.ts       — GET/POST/PATCH/DELETE /v1/packages
  sms.service.ts           — GET/POST /v1/sms/*
  dashboard.service.ts     — GET /v1/dashboard/*
  …

services/superadmin/
  analytics.service.ts     — GET /v1/superadmin/analytics/*
  billing.service.ts       — GET/PATCH /v1/superadmin/billing/*
  queue.service.ts         — GET /v1/superadmin/system/queues
  …
```

---

## Tier System

Tenants are on one of three tiers: `basic`, `pro`, `enterprise`. The `TierGate` component wraps any feature that is only available on higher tiers:

```tsx
<TierGate feature="advancedAnalytics">
  <AnalyticsDashboard />
</TierGate>
```

If the tenant's tier does not include the feature, `TierGate` renders `<UpgradeBanner>` instead of the children.

The feature flag matrix is defined in `src/utils/tierConfig.ts`, which mirrors the backend's `src/services/tierConfig.service.ts`.

| Feature | basic | pro | enterprise |
|---------|-------|-----|-----------|
| `advancedAnalytics` | — | ✓ | ✓ |
| `bulkSms` | — | ✓ | ✓ |
| `multiRouter` | — | — | ✓ |

---

## Build & Deployment

```bash
# Type-check without emitting
npm run type-check

# Lint
npm run lint

# Production build (outputs to dist/)
npm run build

# Preview production build locally
npm run preview
```

The app is deployed to **Vercel**. All routes are rewritten to `index.html` via `vercel.json` (SPA fallback). Set `VITE_API_URL` in Vercel project environment variables to point to the production backend.

---

## Key Docs

| File | Contents |
|------|---------|
| [`docs/architecture.md`](docs/architecture.md) | Full routing tree, context provider order, service layer map, all hooks, tier system |
