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
  clientId: number;
  amount: number;
  mpesaCode: string;
  phone?: string;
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
