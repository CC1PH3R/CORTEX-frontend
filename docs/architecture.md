# Frontend Architecture Reference

> **Scope:** `cortex-frontend/src/`
> **Stack:** React 18, TypeScript, Vite, Tailwind CSS, React Router v6
> **Last updated:** May 2026

---

## Table of Contents

1. [Project Structure](#1-project-structure)
2. [Routing](#2-routing)
3. [Context Layer](#3-context-layer)
4. [Service Layer](#4-service-layer)
5. [Axios Instance & Token Refresh](#5-axios-instance--token-refresh)
6. [Hooks](#6-hooks)
7. [Component Conventions](#7-component-conventions)
8. [Tier System](#8-tier-system)

---

## 1. Project Structure

```
cortex-frontend/src/
  App.tsx             — Root: context providers + React Router tree
  main.tsx            — Entry point, React.StrictMode
  api/
    axios.ts          — Axios instance, proactive token refresh interceptor
  context/            — React Context providers (see §3)
  routes/
    ProtectedRoute.tsx — RBAC guard component
  pages/
    admin/            — Admin pages (Dashboard, Clients, Packages, …)
    superadmin/       — Superadmin pages (Tenants, SystemHealth, …)
  layout/
    DashboardLayout.tsx — Sidebar + header shell for authenticated pages
  services/
    admin/            — One service file per admin API domain
    superadmin/       — One service file per superadmin API domain
    notification.service.ts
  hooks/              — Reusable React hooks (form, pagination, search, sort)
  components/
    ui/               — Primitive components (buttons, inputs, modals, …)
    TierGate.tsx      — Feature-flag gate component
    UpgradeBanner.tsx — Shown inside locked TierGate areas
  utils/
    tierConfig.ts     — Frontend mirror of backend tier config
  types/              — TypeScript interfaces and enums
```

---

## 2. Routing

React Router v6 is used with `<BrowserRouter>`. The route tree is defined in `App.tsx`.

### Public routes (no authentication)

| Path | Page |
|------|------|
| `/` | Home (landing page) |
| `/login` | Login (email → OTP → JWT) |
| `/forgot-password` | Password reset request |
| `/reset-password` | Password reset form (token from URL) |

### Protected routes (`<ProtectedRoute>`)

All authenticated routes are wrapped in a single `<ProtectedRoute>` element that redirects to `/login` if `user` is `null` in `AuthContext`. All protected routes share the `<DashboardLayout>` shell (sidebar + header).

#### Admin routes (accessible to `ADMIN` role)

| Path | Page |
|------|------|
| `/dashboard` | Dashboard summary stats |
| `/clients` | Client management |
| `/packages` | Package (tier) management |
| `/subscriptions` | Subscription list |
| `/transactions` | Payment history |
| `/mikrotik` | Router management + integrity report |
| `/sms` | SMS templates and send |
| `/sms/bulk` | Bulk SMS campaigns |
| `/credit-ledger` | Credit ledger |
| `/activity-logs` | Audit log viewer |
| `/account` | Account settings |

#### Superadmin routes (`<ProtectedRoute requireSuperAdmin>`)

Nested inside the authenticated route tree. `ProtectedRoute` checks `user.role === 'SUPER_ADMIN'`; non-superadmin users are redirected to `/dashboard`.

| Path | Page |
|------|------|
| `/superadmin/dashboard` | Platform overview |
| `/superadmin/tenants` | Tenant list |
| `/superadmin/tenants/new` | Tenant onboarding |
| `/superadmin/tenants/:tenantId/settings` | Tenant settings |
| `/superadmin/system` | System health (queues, DB, Redis) |
| `/superadmin/billing` | Platform billing cycles |
| `/superadmin/analytics` | Platform analytics |
| `/superadmin/queues` | BullMQ Board iframe |
| `/superadmin/audit` | Platform-wide audit logs |

### `ProtectedRoute` component

```tsx
// routes/ProtectedRoute.tsx
<ProtectedRoute requireSuperAdmin={false} requireAdmin={false} />
```

| Prop | Behaviour |
|------|-----------|
| (no props) | Allows any authenticated user (`ADMIN` or `SUPER_ADMIN`) |
| `requireSuperAdmin` | Redirects non-SUPER_ADMIN to `/dashboard` |
| `requireAdmin` | Redirects non-ADMIN to `/superadmin/dashboard` |

While `AuthContext` is still resolving, the route renders a full-screen `<LoadingSpinner>`.

### Fallback

`<Route path="*">` catches all unmatched paths and redirects to `/`.

---

## 3. Context Layer

Providers are nested in `App.tsx` in this exact order (outermost → innermost):

```
ThemeProvider
  └─ AuthProvider
       └─ TierProvider
            └─ NotificationProvider
                 └─ LayoutProvider
                      └─ BrowserRouter
```

Dependency order is intentional:
- `TierProvider` depends on `AuthContext` (reads `user.role` to decide when to fetch tier).
- `NotificationProvider` depends on `AuthContext` (only polls when `user` is set).
- `LayoutProvider` has no upstream dependencies.
- `ThemeProvider` has no upstream dependencies.

### `AuthContext`

**File:** `src/context/AuthContext.tsx`

The central auth state store.

| What it provides | Description |
|------------------|-------------|
| `user` | `AuthUser \| null` — `null` if not authenticated |
| `loading` | `true` during initial auth check |
| `requiresLegalAcceptance` | `true` if admin has not yet accepted terms |
| `requestOTP(email, password)` | Step 1 of login |
| `verifyOTP(email, otp)` | Step 2 of login — returns `accessToken`, sets `localStorage` |
| `logout()` | Calls `DELETE /v1/auth/logout`, clears localStorage and headers |
| `checkAuth()` | Runs on mount — restores `user` from `localStorage.token` |
| `isSuperAdmin()` / `isAdmin()` | Role helpers |

**Token storage:** `accessToken` is stored in `localStorage` under `'token'`. User data (without token) is stored under `'userData'`. The `Authorization` header is set on the shared `api` axios instance after login/restore.

**Legal acceptance:** On restore, if `role === 'ADMIN'`, `checkLegalAcceptance()` is called. If the user has outstanding legal documents, `requiresLegalAcceptance` is set to `true` and a modal is displayed.

### `TierContext`

**File:** `src/context/TierContext.tsx`

Fetches and caches the tenant's current subscription tier for the logged-in admin.

| What it provides | Description |
|------------------|-------------|
| `tier` | `'basic' \| 'pro' \| 'enterprise'` — defaults to `'basic'` |
| `limits` | `TierLimits` — feature flags and account caps for the current tier |
| `hasFeature(feature)` | `boolean` — whether the current tier includes the given feature flag |

Fetched once after login via `billingService.getAccountInfo()`. Not available for `SUPER_ADMIN` (bypassed).

### `NotificationContext`

**File:** `src/context/NotificationContext.tsx`

Polls for unread notifications every **30 seconds** while a user is logged in.

| What it provides | Description |
|------------------|-------------|
| `notifications` | Full notification list (last fetch) |
| `urgentNotifications` | Notifications matching urgent types |
| `hasUrgentUnread` | `true` if any urgent notification is unread |
| `unreadCount` | Current unread count |
| `markAsRead(id)` / `markAllAsRead()` | Mutate notification state |

**Urgent notification types:** `SMS_CREDIT_EXHAUSTED`, `STUCK_PAYMENT`, `RECONCILIATION_FAILED`, `ACTIVATION_INCONSISTENCY`

A toast appears if the unread count increases since the last poll.

### `ThemeContext`

**File:** `src/context/ThemeContext.tsx`

| What it provides | Description |
|------------------|-------------|
| `theme` | `'light' \| 'dark'` |
| `isDark` | Boolean shorthand |
| `toggleTheme()` | Toggles and persists to `localStorage('cortex-theme')` |

Initial theme: reads `localStorage`, then falls back to `window.matchMedia('(prefers-color-scheme: dark)')`. Applied by toggling the `dark` CSS class on `document.documentElement` (Tailwind dark mode).

### `LayoutContext`

**File:** `src/context/LayoutContext.tsx`

| What it provides | Description |
|------------------|-------------|
| `sidebarCollapsed` | `boolean` |
| `setSidebarCollapsed` | Direct setter |
| `toggleSidebar()` | Toggle helper |

Used by `DashboardLayout` and the sidebar component to animate the collapsed state.

---

## 4. Service Layer

All API calls are made through thin service modules under `src/services/`. Each file covers one API domain. Services return raw `AxiosResponse` — callers destructure `response.data`.

### Admin services (`src/services/admin/`)

| File | Backend routes |
|------|---------------|
| `client.service.ts` | `GET/POST/PATCH/DELETE /v1/clients` |
| `package.service.ts` | `GET/POST/PATCH/DELETE /v1/packages` |
| `subscription.service.ts` | `GET/POST/PATCH /v1/subscriptions` |
| `transaction.service.ts` | `GET /v1/payments` |
| `billing.service.ts` | `GET /v1/billing`, `POST /v1/billing/finalize` |
| `creditLedger.service.ts` | `GET/POST /v1/credit-balance` |
| `grace.service.ts` | `GET/POST/DELETE /v1/grace` |
| `sms.service.ts` | `GET/POST /v1/sms` |
| `bulkSms.service.ts` | `POST /v1/bulk-sms` |
| `mikrotik.service.ts` | `GET/POST /v1/mikrotik` |
| `sync.service.ts` | `POST /v1/sync` |
| `auditLog.service.ts` | `GET /v1/audit-log` |
| `dashboard.service.ts` | `GET /v1/dashboard` |
| `legal.service.ts` | `GET/POST /v1/legal` |

### Superadmin services (`src/services/superadmin/`)

| File | Backend routes |
|------|---------------|
| `tenant.service.ts` | `/v1/superadmin/tenants` |
| `billing.service.ts` | `/v1/superadmin/billing` |
| `analytics.service.ts` | `/v1/superadmin/analytics` |
| `system.service.ts` | `/v1/superadmin/system` |
| `audit.service.ts` | `/v1/superadmin/audit` |
| `queue.service.ts` | `/v1/superadmin/queues` |

### Notification service

`src/services/notification.service.ts` — calls `/v1/notifications`. Used directly by `NotificationContext`.

---

## 5. Axios Instance & Token Refresh

**File:** `src/api/axios.ts`

A single shared `axios` instance (`api`) is used by all service files.

```ts
const api = axios.create({
  baseURL: import.meta.env.DEV ? '/v1' : import.meta.env.VITE_API_URL,
  withCredentials: true   // Required for the refreshToken cookie
});
```

In development, `baseURL: '/v1'` routes through the Vite dev server proxy (configured in `vite.config.mts`) to avoid CORS issues.

### Proactive token refresh

After login or auth restore, `initializeTokenRefresh(token)` is called. This decodes the JWT locally (no signature verification — client-side only) to read `exp`, then schedules a `setTimeout` to fire **30 seconds before expiry**:

```
Token issued (120 min TTL)
    │
    ├─── 119m 30s ─── proactive refresh fires
    │                   → POST /v1/auth/refresh (withCredentials: true)
    │                   → receives new accessToken
    │                   → updates localStorage + Authorization header
    │                   → reschedules next refresh
    │
    └─── 120m ─── token expires (should already be refreshed)
```

If the proactive refresh fails, the response interceptor handles expired-token errors reactively:
- On 401 with `_skipAuthRetry = false`: queues the original request, attempts a single refresh, then retries all queued requests.
- If refresh fails: clears auth state and redirects to `/login`.

---

## 6. Hooks

All hooks are exported from `src/hooks/index.ts`.

### `useForm(initialValues, onSubmit?, validate?)`

Manages controlled form state for multi-field forms.

| Returns | Description |
|---------|-------------|
| `values` | Current field values |
| `errors` | Validation error messages per field |
| `touched` | Which fields have been blurred |
| `isSubmitting` | `true` while `onSubmit` is running |
| `handleChange` | `onChange` handler (supports checkbox) |
| `handleBlur` | `onBlur` handler — triggers per-field validation |
| `handleSubmit` | Runs `validate`, then `onSubmit` if no errors |
| `reset()` | Restores `initialValues` |

Validation runs on blur (per-field) and on submit (all fields). If `validate` is not provided, no validation runs.

### `usePagination(totalItems, initialItemsPerPage?)`

Client-side pagination.

| Returns | Description |
|---------|-------------|
| `currentPage` | 1-based page index |
| `totalPages` | `Math.ceil(totalItems / itemsPerPage)` |
| `startIndex` / `endIndex` | Slice boundaries |
| `goToPage(n)` | Clamped to `[1, totalPages]` |
| `nextPage()` / `previousPage()` | Boundary-safe navigation |
| `setPageSize(n)` | Updates `itemsPerPage`, resets to page 1 |

### `useSearch<T>(data, searchKeys?)`

Client-side fuzzy substring search.

| Returns | Description |
|---------|-------------|
| `searchTerm` | Current search string |
| `setSearchTerm` | Setter |
| `filteredData` | Memoised subset of `data` matching `searchTerm` |

If `searchKeys` is provided, only the named keys (including dot-notation nested keys) are searched. If omitted, all string and number values are searched.

### `useSorting<T>(data, initialSortKey?, initialDirection?)`

Client-side column sorting.

| Returns | Description |
|---------|-------------|
| `sortKey` | Current sort column |
| `sortDirection` | `'asc' \| 'desc'` |
| `sortedData` | Memoised sorted copy of `data` |
| `handleSort(key)` | Toggles direction if same key, resets to `'asc'` on new key |

Handles string (case-insensitive), number, and null values. Null values sort last.

### `useModal()`

`{ isOpen, open(), close(), toggle() }` — simple boolean toggle for modal visibility.

### `useToast()`

Thin wrapper around `react-hot-toast` with pre-configured variants (`success`, `error`, `info`, `warn`).

---

## 7. Component Conventions

### `ui/` primitives

Reusable design-system components with no business logic. Examples:
- `Button`, `Input`, `Select`, `Textarea`
- `Modal`, `Drawer`
- `Table`, `TableRow`, `TableCell`
- `Badge`, `Spinner`, `LoadingSpinner`
- `Card`, `StatCard`

These accept only styling props and standard HTML event handlers. They have no knowledge of API services or context.

### Domain components

Live alongside pages or in domain-specific subdirectories under `components/`. They may use context (`useTier`, `useAuth`) and hook into services. They are not intended for reuse outside their domain.

### Composition pattern

Pages use domain components for layout and `ui/` primitives for interactive elements. Data fetching happens in the page component (or a custom hook at the page level). Props are passed down; no prop drilling beyond one level.

---

## 8. Tier System

### `TierGate` component

```tsx
// components/TierGate.tsx
<TierGate feature="advancedAnalytics">
  <AnalyticsDashboard />
</TierGate>
```

Renders `children` if `hasFeature(feature)` returns `true` for the current tenant tier. Otherwise renders `<UpgradeBanner currentTier={tier} requiredTier={requiredTierForFeature(feature)} />`.

### `useTier()` hook

Returns `{ tier, limits, hasFeature }` from `TierContext`. Throws if used outside `TierProvider`.

### `tierConfig.ts`

A direct frontend mirror of `cortex-backend/src/services/tierConfig.service.ts`. Must be kept in sync manually when tier definitions change.

| Export | Description |
|--------|-------------|
| `TIER_CONFIG` | Feature flags and limits per tier |
| `VALID_TIERS` | `['basic', 'pro', 'enterprise']` |
| `getTierLimits(tier)` | Returns `TierLimits` for the tier |
| `tierHasFeature(tier, feature)` | Boolean check |
| `requiredTierForFeature(feature)` | Returns the minimum tier string for the feature |

### Feature flag table

| Feature | `basic` | `pro` | `enterprise` |
|---------|---------|-------|--------------|
| `advancedAnalytics` | ✗ | ✓ | ✓ |
| `multiRouter` | ✗ | ✗ | ✓ |
| `apiAccess` | ✗ | ✗ | ✓ |
| `whiteLabelBranding` | ✗ | ✗ | ✓ |
