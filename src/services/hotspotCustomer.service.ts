/**
 * Public customer hotspot API client.
 *
 * Uses absolute VITE_API_URL (not the Vite /v1 proxy) so the browser always
 * sends Origin — required for publicSubdomainMiddleware tenant resolution.
 * credentials: 'omit' — portals must never receive admin refresh cookies.
 */

export interface HotspotTenantBranding {
  subdomain: string;
  displayName: string;
  portalPrimaryColor: string;
  portalLogoUrl: string | null;
  portalShowBranding: boolean;
  hotspotDescription: string | null;
}

/** Active sellable package from GET /customer/hotspot/packages. */
export interface HotspotPackage {
  id: number;
  name: string;
  description: string | null;
  duration: number;
  durationUnit: string;
  durationLabel: string;
  speed: string;
  price: number;
  currency: string;
}

export interface HotspotApiErrorBody {
  success?: boolean;
  error?: string;
}

export class HotspotCustomerApiError extends Error {
  readonly status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = 'HotspotCustomerApiError';
    this.status = status;
  }
}

/** Always absolute so browsers send Origin (required for public tenant resolve). */
export function customerApiBaseUrl(): string {
  const base =
    (import.meta.env.VITE_API_URL as string | undefined) || 'http://localhost:5000/v1';
  return base.replace(/\/$/, '');
}

async function customerFetch<T>(
  path: string,
  init: RequestInit = {},
  signal?: AbortSignal
): Promise<T> {
  const url = `${customerApiBaseUrl()}${path.startsWith('/') ? path : `/${path}`}`;

  let res: Response;
  try {
    res = await fetch(url, {
      ...init,
      headers: {
        Accept: 'application/json',
        ...(init.headers || {}),
      },
      credentials: 'omit',
      signal,
    });
  } catch (err: unknown) {
    throw new HotspotCustomerApiError(
      err instanceof Error ? err.message : 'Network request failed',
      0
    );
  }

  const body = (await res.json().catch(() => null)) as
    | ({ success?: boolean; data?: T; error?: string } & HotspotApiErrorBody)
    | null;

  if (!res.ok || !body?.success || body.data === undefined) {
    throw new HotspotCustomerApiError(
      body?.error || `Request failed (${res.status})`,
      res.status
    );
  }

  return body.data;
}

/**
 * GET /v1/customer/hotspot/tenant
 * Branding for the Origin-resolved ACTIVE tenant.
 */
export async function fetchHotspotTenant(
  signal?: AbortSignal
): Promise<HotspotTenantBranding> {
  return customerFetch<HotspotTenantBranding>('/customer/hotspot/tenant', { method: 'GET' }, signal);
}

/**
 * GET /v1/customer/hotspot/packages
 * Active packages for the Origin-resolved tenant (price ascending).
 */
export async function fetchHotspotPackages(
  signal?: AbortSignal
): Promise<HotspotPackage[]> {
  const data = await customerFetch<{ packages: HotspotPackage[] }>(
    '/customer/hotspot/packages',
    { method: 'GET' },
    signal
  );
  return Array.isArray(data.packages) ? data.packages : [];
}

/** Successful POST /customer/hotspot/purchase payload. */
export interface HotspotPurchaseResult {
  purchaseId: number;
  status: 'PENDING' | 'CONNECTING' | 'SUCCESS' | 'FAILED';
  checkoutRequestId: string | null;
  amount: number;
  currency: string;
  phoneNumber: string;
  macAddress: string;
  customerMessage?: string;
}

export interface CreateHotspotPurchaseInput {
  packageId: number;
  phoneNumber: string;
  macAddress: string;
}

/**
 * Map API failures to short customer-facing copy.
 * Never surface hostnames, URLs, or raw browser/network strings.
 */
export function mapHotspotPurchaseError(err: unknown): string {
  if (!(err instanceof HotspotCustomerApiError)) {
    return customerSafeNetworkMessage(err);
  }

  switch (err.status) {
    case 0:
      return customerSafeNetworkMessage(err);
    case 400:
      return sanitizeCustomerError(err.message) || 'Check your phone number and try again.';
    case 404:
      return 'That package is no longer available. Pick another plan.';
    case 429:
      return (
        sanitizeCustomerError(err.message) ||
        'Too many attempts. Please wait a moment and try again.'
      );
    case 503:
      return (
        sanitizeCustomerError(err.message) ||
        'Payments aren’t set up for this network yet. Try again later.'
      );
    case 502:
      return (
        sanitizeCustomerError(err.message) ||
        'Couldn’t start the payment prompt. If M-Pesa charged you, wait before retrying.'
      );
    default:
      return (
        sanitizeCustomerError(err.message) ||
        'Purchase failed. Please try again.'
      );
  }
}

/** True when a string looks like infra leakage (host, URL, Failed to fetch…). */
function looksLikeInfraLeak(message: string): boolean {
  const m = message.trim();
  if (!m) return true;
  if (/failed to fetch/i.test(m)) return true;
  if (/networkerror|load failed|err_network|econnrefused|enotfound/i.test(m)) {
    return true;
  }
  if (/https?:\/\//i.test(m)) return true;
  if (/\b[\w-]+\.(cortexautobill|vercel|railway|cloudflare|safaricom)\.[a-z]{2,}\b/i.test(m)) {
    return true;
  }
  if (/\bapi\.[\w.-]+\b/i.test(m)) return true;
  return false;
}

function sanitizeCustomerError(message: string | undefined): string | null {
  if (!message?.trim()) return null;
  if (looksLikeInfraLeak(message)) return null;
  return message.trim();
}

function customerSafeNetworkMessage(err: unknown): string {
  if (err instanceof Error && sanitizeCustomerError(err.message)) {
    return err.message.trim();
  }
  return 'Couldn’t reach the payment service. Check Wi‑Fi and try again.';
}

/**
 * POST /v1/customer/hotspot/purchase
 * DB-first STK — requires captive macAddress.
 */
export async function createHotspotPurchase(
  input: CreateHotspotPurchaseInput,
  signal?: AbortSignal
): Promise<HotspotPurchaseResult> {
  return customerFetch<HotspotPurchaseResult>(
    '/customer/hotspot/purchase',
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        packageId: input.packageId,
        phoneNumber: input.phoneNumber,
        macAddress: input.macAddress,
      }),
    },
    signal
  );
}

/** DB-mapped poll status from GET /customer/hotspot/status (never calls Daraja). */
export type HotspotPollStatus = 'PENDING' | 'CONNECTING' | 'SUCCESS' | 'FAILED';

export interface HotspotPurchaseStatus {
  purchaseId: number;
  status: HotspotPollStatus;
  dbStatus: string;
  amount: number;
  currency: string;
  phoneNumber: string;
  macAddress: string;
  expiresAt: string | null;
  activatedAt: string | null;
  packageName: string;
  duration: string;
  /** Present when status === SUCCESS */
  mac?: string;
}

export interface FetchHotspotPurchaseStatusInput {
  purchaseId?: number;
  checkoutRequestId?: string;
}

/**
 * GET /v1/customer/hotspot/status
 * Postgres-only — browser must never call Daraja.
 */
export async function fetchHotspotPurchaseStatus(
  input: FetchHotspotPurchaseStatusInput,
  signal?: AbortSignal
): Promise<HotspotPurchaseStatus> {
  const params = new URLSearchParams();
  if (input.purchaseId != null) {
    params.set('purchaseId', String(input.purchaseId));
  }
  if (input.checkoutRequestId) {
    params.set('checkoutRequestId', input.checkoutRequestId);
  }
  const qs = params.toString();
  if (!qs) {
    throw new HotspotCustomerApiError('purchaseId or checkoutRequestId is required', 400);
  }
  return customerFetch<HotspotPurchaseStatus>(
    `/customer/hotspot/status?${qs}`,
    { method: 'GET' },
    signal
  );
}
