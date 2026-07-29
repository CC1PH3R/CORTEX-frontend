import api from '../../api/axios';

export type HotspotPurchaseStatus =
  | 'PENDING'
  | 'PAID'
  | 'ACTIVE'
  | 'FAILED'
  | 'TIMEOUT'
  | 'EXPIRED'
  | 'REVOKED';

export interface HotspotAdminPackage {
  id: number;
  tenantId: number;
  name: string;
  description: string | null;
  duration: number;
  durationUnit: string;
  speed: string;
  bandwidth: number | null;
  profileName: string;
  price: number;
  currency: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CreateHotspotPackageInput {
  name: string;
  description?: string | null;
  duration: number;
  durationUnit?: string;
  speed: string;
  bandwidth?: number | null;
  profileName: string;
  price: number;
  currency?: string;
  isActive?: boolean;
}

export type UpdateHotspotPackageInput = Partial<CreateHotspotPackageInput>;

export interface HotspotAdminPurchase {
  id: number;
  tenantId: number;
  packageId: number;
  phoneNumber: string;
  macAddress: string;
  amount: number;
  status: HotspotPurchaseStatus | string;
  checkoutRequestId: string | null;
  merchantRequestId: string | null;
  mpesaCode?: string | null;
  resultCode?: number | null;
  activatedAt: string | null;
  expiresAt: string | null;
  createdAt: string;
  updatedAt: string;
  package?: {
    id: number;
    name: string;
    duration: number;
    durationUnit: string;
  } | null;
}

export interface ListHotspotPurchasesFilters {
  status?: string;
  phone?: string;
  mac?: string;
  from?: string;
  to?: string;
  limit?: number;
  offset?: number;
}

export interface ListHotspotPurchasesResult {
  purchases: HotspotAdminPurchase[];
  total: number;
  limit: number;
  offset: number;
}

interface ApiSuccess<T> {
  success: boolean;
  data: T;
  error?: string;
}

function authHeaders(): Record<string, string> {
  const token = localStorage.getItem('token');
  return token ? { Authorization: `Bearer ${token}` } : {};
}

function assertSuccess<T>(body: ApiSuccess<T>, fallback: string): T {
  if (!body?.success || body.data === undefined) {
    throw new Error(body?.error || fallback);
  }
  return body.data;
}

const HotspotAdminService = {
  listPackages: async (includeInactive = true): Promise<HotspotAdminPackage[]> => {
    const response = await api.get('/admin/hotspot/packages', {
      params: { includeInactive },
      headers: authHeaders(),
    });
    const data = assertSuccess<{ packages: HotspotAdminPackage[] }>(
      response.data,
      'Failed to load hotspot packages'
    );
    return Array.isArray(data.packages) ? data.packages : [];
  },

  getPackage: async (id: number): Promise<HotspotAdminPackage> => {
    const response = await api.get(`/admin/hotspot/packages/${id}`, {
      headers: authHeaders(),
    });
    const data = assertSuccess<{ package: HotspotAdminPackage }>(
      response.data,
      'Failed to load hotspot package'
    );
    return data.package;
  },

  createPackage: async (
    input: CreateHotspotPackageInput
  ): Promise<HotspotAdminPackage> => {
    const response = await api.post('/admin/hotspot/packages', input, {
      headers: {
        ...authHeaders(),
        'Content-Type': 'application/json',
      },
    });
    const data = assertSuccess<{ package: HotspotAdminPackage }>(
      response.data,
      'Failed to create hotspot package'
    );
    return data.package;
  },

  updatePackage: async (
    id: number,
    input: UpdateHotspotPackageInput
  ): Promise<HotspotAdminPackage> => {
    const response = await api.put(`/admin/hotspot/packages/${id}`, input, {
      headers: {
        ...authHeaders(),
        'Content-Type': 'application/json',
      },
    });
    const data = assertSuccess<{ package: HotspotAdminPackage }>(
      response.data,
      'Failed to update hotspot package'
    );
    return data.package;
  },

  /** Soft-disable (isActive: false). */
  disablePackage: async (
    id: number
  ): Promise<{ package: HotspotAdminPackage; softDisabled: boolean; alreadyDisabled?: boolean }> => {
    const response = await api.delete(`/admin/hotspot/packages/${id}`, {
      headers: authHeaders(),
    });
    return assertSuccess(response.data, 'Failed to disable hotspot package');
  },

  listPurchases: async (
    filters: ListHotspotPurchasesFilters = {}
  ): Promise<ListHotspotPurchasesResult> => {
    const response = await api.get('/admin/hotspot/purchases', {
      params: filters,
      headers: authHeaders(),
    });
    const data = assertSuccess<ListHotspotPurchasesResult>(
      response.data,
      'Failed to load hotspot purchases'
    );
    return {
      purchases: Array.isArray(data.purchases) ? data.purchases : [],
      total: data.total ?? 0,
      limit: data.limit ?? filters.limit ?? 50,
      offset: data.offset ?? filters.offset ?? 0,
    };
  },

  requeueAuthorize: async (purchaseId: number): Promise<unknown> => {
    const response = await api.post(
      `/admin/hotspot/purchases/${purchaseId}/requeue-authorize`,
      {},
      { headers: authHeaders() }
    );
    return assertSuccess(response.data, 'Failed to re-queue authorize');
  },
};

export default HotspotAdminService;
