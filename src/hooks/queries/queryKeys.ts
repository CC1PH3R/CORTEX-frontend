import type { ListHotspotPurchasesFilters } from '@/services/admin/hotspot.service';

export const queryKeys = {
  clients: {
    all: ['clients'] as const,
    detail: (id: number) => ['clients', id] as const,
  },
  packages: {
    all: ['packages'] as const,
    detail: (id: number) => ['packages', id] as const,
  },
  hotspot: {
    all: ['hotspot'] as const,
    packages: (includeInactive: boolean) =>
      ['hotspot', 'packages', { includeInactive }] as const,
    purchases: (filters: ListHotspotPurchasesFilters) =>
      ['hotspot', 'purchases', filters] as const,
  },
  transactions: {
    all: ['transactions'] as const,
  },
  subscriptions: {
    list: (filters: Record<string, string | number | null | undefined>) => ['subscriptions', filters] as const,
  },
  creditLedger: {
    all: ['creditLedger'] as const,
    withBalance: ['creditLedger', 'withBalance'] as const,
    balance: (id: number) => ['creditLedger', 'balance', id] as const,
  },
  dashboard: {
    all: ['dashboard'] as const,
    metrics: ['dashboard', 'metrics'] as const,
    financials: ['dashboard', 'financials'] as const,
    packageRevenue: ['dashboard', 'packageRevenue'] as const,
    health: ['dashboard', 'health'] as const,
  },
  mikrotik: {
    all: ['mikrotik'] as const,
    health: ['mikrotik', 'health'] as const,
    integrity: ['mikrotik', 'integrity'] as const,
  },
  sms: {
    all: ['sms'] as const,
    history: ['sms', 'history'] as const,
    capability: ['sms', 'capability'] as const,
    campaign: (id: number) => ['sms', 'campaign', id] as const,
  },
  account: {
    all: ['account'] as const,
    info: ['account', 'info'] as const,
    currentBilling: ['account', 'currentBilling'] as const,
    history: ['account', 'history'] as const,
    referral: ['account', 'referral'] as const,
  },
  tenants: {
    all: ['tenants'] as const,
    list: (filters: Record<string, string | number | null | undefined>) =>
      ['tenants', 'list', filters] as const,
    detail: (id: number) => ['tenants', id] as const,
    credentials: (id: number) => ['tenants', id, 'credentials'] as const,
  },
  platform: {
    all: ['platform'] as const,
    analytics: ['platform', 'analytics'] as const,
    billingOverview: ['platform', 'billingOverview'] as const,
    revenueTrend: ['platform', 'revenueTrend'] as const,
    systemHealth: ['platform', 'systemHealth'] as const,
    systemJobs: ['platform', 'systemJobs'] as const,
    systemDatabase: ['platform', 'systemDatabase'] as const,
    queues: ['platform', 'queues'] as const,
    tenantBilling: (tenantId: number) => ['platform', 'tenantBilling', tenantId] as const,
  },
  audit: {
    all: ['audit'] as const,
    platformLogs: (filters: Record<string, string | number | null | undefined>) =>
      ['audit', 'platform', filters] as const,
    activityLogs: (filters: Record<string, string | number | null | undefined>) =>
      ['audit', 'activity', filters] as const,
    activityStats: (days: number) => ['audit', 'activity', 'stats', days] as const,
  },
  feedback: {
    all: ['feedback'] as const,
    list: (filters: Record<string, string | number | null | undefined>) =>
      ['feedback', 'list', filters] as const,
  },
};
