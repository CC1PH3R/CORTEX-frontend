// Generic Response Types
export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

// Authentication
export interface LoginRequest {
  email: string;
  password: string;
}

export interface LoginResponse {
  success: boolean;
  requiresOTP: boolean;
  message?: string;
}

export interface OTPVerifyRequest {
  email: string;
  otp: string;
}

export interface OTPVerifyResponse {
  success: boolean;
  token: string;
  refreshToken: string;
  user: {
    id: number;
    email: string;
    role: string;
    tenantId: number | null;
    username: string;
    requiresLegalAcceptance: boolean;
  };
}

export interface RefreshTokenResponse {
  accessToken: string;
}

// Client Operations
export interface CreateClientRequest {
  account: string;
  username?: string;
  phone?: string;
  packageId?: number;
  location?: string;
}

export interface UpdateClientRequest {
  username?: string;
  phone?: string;
  packageId?: number;
  location?: string;
}

// Package Operations
export interface CreatePackageRequest {
  profileName: string;
  displayName?: string;
  speed: number;
  price: number;
  duration?: number;
}

export interface UpdatePackageRequest {
  displayName?: string;
  price?: number;
  duration?: number;
}

// Payment Operations
export interface ManualPaymentRequest {
  clientId?: number;
  amount: number;
  mpesaCode: string;
  name?: string;
  phone?: string;
  billRefNumber?: string;
}

export interface PaymentCorrectionRequest {
  paymentId: number;
  correctedBillRefNumber: string;
  reason: string;
}

// SMS Operations
export interface SendSMSRequest {
  recipients: string[];
  message: string;
}

export interface BulkSMSRequest {
  name: string;
  message: string;
  templateId?: number;
  recipientFilter?: Record<string, unknown>;
}

// Grace Period 
export interface GrantGraceRequest {
  clientId: number;
  days: number;
  reason: string;
}

// Tenant Operations (SuperAdmin)
export interface CreateTenantRequest {
  name: string;
  displayName: string;
  subdomain: string;
  subscriptionTier?: string;
  pricePerClient: number;
  hotspotCommissionPercent?: number;
  referralCode?: string;
}

export interface SetupTenantAdminRequest {
  email: string;
  username: string;
  password: string;
}

export interface TenantCredentialsRequest {
  mikrotikConfig?: {
    host: string;
    port: number;
    username: string;
    password: string;
  };
  mpesaConfig?: Record<string, string>;
  atConfig?: {
    apiKey: string;
    username: string;
    senderId?: string;
  };
}

// Dashboard Types
export interface DashboardMetrics {
  clients: {
    active: number;
    total: number;
    disabled: number;
    activationRate: number;
    newThisMonth: number;
  };
  revenue: {
    currentMonth: number;
    pending: number;
    pendingCount: number;
  };
  subscriptions: {
    active: number;
    expired: number;
    expiringIn7Days: number;
    totalManaged: number;
  };
  health: {
    paymentDeliveryRate: number;
    totalPaymentsLast30Days: number;
    automaticPayments: number;
    manualPayments: number;
  };
}

export interface FinancialReportDay {
  date: string;
  completed: number;
  pending: number;
  failed: number;
  revenue: number;
  totalPayments: number;
}

export interface PackageRevenueItem {
  packageId: number;
  packageName: string;
  speed: number;
  price: number;
  revenue: number;
  subscriptionCount: number;
  activeSubscriptions: number;
}

// Admin Dashboard Financials
export interface DashboardFinancials {
  summary: {
    totalRevenue?: number;
    averageDaily?: number;
    totalPayments?: number;
    peakDay?: { revenue: number; date: string };
  };
  dailyData: FinancialReportDay[];
}

// Admin System Health
export interface AdminSystemHealth {
  status: string;
  timestamp: string;
  uptime?: string;
  database?: { status?: string; [key: string]: unknown };
  lastActivity?: {
    payment?: string;
    subscription?: string;
    clientSync?: string;
  };
  warnings?: string[];
}

// Activity Log Stats
export interface ActivityLogStats {
  totalLogins: number;
  failedLogins: number;
  successRate: number;
  period: string;
}

// Account / Billing types (admin)
export interface AccountInfo {
  username: string;
  email: string;
  role: string;
  createdAt: string;
  tenant?: {
    id: number;
    name: string;
    displayName: string;
    status: string;
    subscriptionTier: string;
    pricePerClient: number;
  };
}

export interface CurrentBillingData {
  status: string;
  period: { month: string; start: string; end: string };
  activeClients: number;
  pricePerClient: number;
  totalAmount: number;
  finalizedAt?: string;
}

export interface BillingSummaryData {
  totalBilled: number;
  monthsTracked: number;
  avgClientsPerMonth: number;
  unpaidTotal?: number;
  trend?: { clientChange: number; amountChange: number };
}

export interface BillingHistoryItem {
  id: number;
  period: string;
  startDate: string;
  endDate: string;
  activeClients: number;
  pricePerClient: number;
  totalAmount: number;
  finalizedAt: string;
  paymentStatus?: 'PAID' | 'UNPAID';
  paidAt?: string;
}

// SuperAdmin Platform Metrics
export interface PlatformMetrics {
  totalTenants: number;
  activeTenants: number;
  suspendedTenants: number;
  totalClients: number;
  activeClients: number;
  monthlyRevenue: number;
  totalPayments: number;
  totalUsers: number;
  tenantGrowth?: number;
}

// SuperAdmin System Health
export interface SuperAdminSystemHealth {
  status: string;
  timestamp: string;
  uptime?: string;
  database?: {
    status: string;
    tenants?: number;
    users?: number;
    clients?: number;
  };
  memory?: {
    heapUsed: string;
    heapTotal: string;
    rss: string;
  };
}

// Tenant Billing
export interface TenantBillingItem {
  tenantId: number;
  tenantName: string;
  status: string;
  activeClients: number;
  pricePerClient: number;
  pppoeAmount?: number;
  hotspotCollections?: number;
  hotspotCommissionPercent?: number;
  hotspotFee?: number;
  monthlyAmount: number;
  previousMonthAmount?: number;
  unpaidCycles?: number;
}

export interface UnpaidBillingSummary {
  unpaidCount: number;
  unpaidTotal: number;
  oldestUnpaidDate?: string;
}

export interface BillingOverviewData {
  summary: {
    totalRevenue: number;
    totalPppoe?: number;
    totalHotspotFee?: number;
    totalHotspotCollections?: number;
    totalTenants: number;
    totalActiveClients: number;
    averageRevenuePerTenant: number;
    growth?: number;
  };
  tenants: TenantBillingItem[];
}

// Platform Analytics
export interface TenantGrowthItem {
  createdAt: string;
  _count: number;
}

export interface PlatformAnalyticsOverview {
  totalTenants: number;
  activeTenants: number;
  suspendedTenants: number;
  totalClients: number;
  activeClients: number;
  monthlyRevenue: number;
  totalPayments: number;
  totalUsers: number;
}

export interface PlatformAnalyticsData {
  overview: PlatformAnalyticsOverview;
  growth: TenantGrowthItem[];
}

// Queue Health
export interface QueueStats {
  total: number;
  active: number;
  waiting: number;
  delayed: number;
  failed: number;
  completed: number;
}

export interface QueueItem {
  name: string;
  description?: string;
  health: string;
  stats: QueueStats;
}

export interface QueueAlert {
  severity: string;
  queue: string;
  message: string;
}

export interface QueueHealthData {
  queues: QueueItem[];
  redis: { connected: boolean; status: string };
  summary: {
    totalJobs: number;
    totalActive: number;
    totalWaiting: number;
    totalDelayed: number;
    totalFailed: number;
    healthStatus: string;
  };
  alerts?: QueueAlert[];
  timestamp?: string;
}
