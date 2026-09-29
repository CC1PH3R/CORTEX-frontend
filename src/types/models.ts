/**
 * Frontend Type Definitions — Domain Models
 *
 * These types mirror the Prisma schema but use string dates (ISO from API)
 * and omit internal/sensitive fields not returned by the API.
 */

// Enums
export type TenantStatus = 'ACTIVE' | 'SUSPENDED' | 'CANCELLED';
export type UserRole = 'SUPER_ADMIN' | 'ADMIN';
export type RouterStatus = 'ENABLED' | 'DISABLED';
export type ServiceType = 'pppoe' | 'hotspot' | 'static';
export type SubscriptionStatus = 'PENDING_ACTIVATION' | 'ACTIVATION_BLOCKED' | 'ACTIVE' | 'EXPIRED';
export type PaymentStatus = 'PENDING' | 'STUCK' | 'COMPLETED' | 'APPLIED_TO_CREDIT' | 'FAILED' | 'CLEARED';
export type SMSStatus = 'PENDING' | 'SENT' | 'FAILED';
export type GraceLogStatus = 'ACTIVE' | 'EXPIRED' | 'REVOKED';
export type BillingCycleStatus = 'OPEN' | 'FINALIZED';

// Core Models
export interface User {
  id: number;
  tenantId: number | null;
  username: string;
  email: string;
  role: UserRole;
  termsAcceptedAt: string | null;
  termsAcceptedVersion: string | null;
  privacyAcceptedAt: string | null;
  privacyAcceptedVersion: string | null;
  requiresLegalAcceptance: boolean;
  createdAt: string;
  updatedAt: string | null;
}

export interface Tenant {
  id: number;
  name: string;
  displayName: string;
  subdomain: string;
  status: TenantStatus;
  subscriptionTier: string;
  pricePerClient: number;
  hotspotCommissionPercent?: number;
  createdAt: string;
  updatedAt: string;
  _count?: { users: number; clients: number; packages: number };
}

export interface Client {
  id: number;
  tenantId: number;
  account: string;
  username: string | null;
  phone: string | null;
  phoneHash: string | null;
  location: string | null;
  packageId: number | null;
  routerStatus: RouterStatus;
  service: string;
  creditBalance: number;
  graceUntil: string | null;
  graceGrantedAt: string | null;
  graceDaysGranted: number | null;
  graceGrantedBy: number | null;
  graceReason: string | null;
  lastSync: string | null;
  mikrotikSyncPending: boolean;
  mikrotikSyncRequestedAt: string | null;
  mikrotikSyncRetryCount: number;
  createdAt: string;
  updatedAt: string;
  // Relations (included when API joins them)
  package?: Package | null;
  subscription?: Subscription[];
}

export interface Package {
  id: number;
  tenantId: number;
  profileName: string;
  displayName: string | null;
  speed: number;
  price: number;
  duration: number;
  rateLimit: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface Subscription {
  id: number;
  tenantId: number;
  clientId: number;
  packageId: number;
  startDate: string;
  endDate: string;
  status: SubscriptionStatus;
  previousSubscriptionId: number | null;
  activationRetries: number;
  lastActivationAttempt: string | null;
  activationError: string | null;
  expiryReminderSentAt: string | null;
  createdAt: string;
  // Relations
  client?: Client;
  package?: Package;
  payments?: Payment[];
}

export interface Payment {
  id: number;
  tenantId: number;
  mpesaCode: string;
  amount: number;
  name: string;
  phoneHash: string | null;
  phone: string | null;
  billRefNumber: string | null;
  correctedBillRefNumber: string | null;
  correctionReason: string | null;
  correctedAt: string | null;
  correctedBy: number | null;
  status: PaymentStatus;
  paymentType?: 'PPPOE_SUBSCRIPTION' | 'HOTSPOT' | string;
  clientId: number | null;
  subscriptionId: number | null;
  purchaseId?: number | null;
  appliedToCredit: boolean;
  isManualEntry: boolean;
  enteredBy: number | null;
  createdAt: string;
  updatedAt: string | null;
  // Relations
  client?: Client;
  subscription?: Subscription;
}

export interface SMS {
  id: number;
  tenantId: number;
  messageId: string;
  recipient: string;
  message: string;
  status: SMSStatus;
  paymentId: number | null;
  retries: number;
  metadata: Record<string, unknown> | null;
  createdAt: string;
  updatedAt: string;
}

export interface Notification {
  id: number;
  tenantId: number;
  type: string;
  title: string;
  message: string;
  link: string | null;
  read: boolean;
  createdAt: string;
}

export interface AuditLog {
  id: number;
  tenantId: number | null;
  userId: number | null;
  eventType: string;
  email: string | null;
  ipAddress: string;
  userAgent: string | null;
  success: boolean;
  errorMessage: string | null;
  metadata: Record<string, unknown> | null;
  createdAt: string;
}

// Secondary Models 
export interface CreditLedger {
  id: number;
  tenantId: number;
  clientId: number;
  amount: number;
  balanceBefore: number;
  balanceAfter: number;
  type: string;
  description: string;
  paymentId: number | null;
  subscriptionId: number | null;
  adminUserId: number | null;
  createdAt: string;
  // Relations
  client?: Client;
  payment?: Payment;
}

export interface GraceLog {
  id: number;
  tenantId: number;
  clientId: number;
  daysGranted: number;
  grantedBy: number;
  grantedByUser?: { id: number; username: string } | null;
  reason: string;
  grantedAt: string;
  expiresAt: string;
  status: GraceLogStatus;
  revokedAt: string | null;
  revokedBy: number | null;
  revokedByUser?: { id: number; username: string } | null;
  // Relations
  client?: Client;
}

export interface AutoRenewalLog {
  id: number;
  tenantId: number;
  clientId: number;
  subscriptionId: number;
  packageId: number;
  packagePrice: number;
  balanceBefore: number;
  balanceAfter: number;
  status: string;
  errorMessage: string | null;
  createdAt: string;
}

export interface SMSTemplate {
  id: number;
  tenantId: number;
  name: string;
  message: string;
  variables: string[];
  isDefault: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface SMSCampaign {
  id: number;
  tenantId: number;
  name: string;
  templateId: number | null;
  message: string;
  recipientFilter: Record<string, unknown> | null;
  totalRecipients: number;
  sentCount: number;
  failedCount: number;
  status: string;
  createdBy: number;
  scheduledAt: string | null;
  startedAt: string | null;
  completedAt: string | null;
  estimatedCost: number | null;
  createdAt: string;
  updatedAt: string;
}

export interface BillingCycle {
  id: number;
  tenantId: number;
  userId: number;
  startDate: string;
  endDate: string;
  activeClients: number;
  pricePerClient: number;
  totalAmount: number;
  status: BillingCycleStatus;
  createdAt: string;
  finalizedAt: string | null;
}

export interface PaymentCorrection {
  id: number;
  tenantId: number;
  paymentId: number;
  originalBillRefNumber: string | null;
  correctedBillRefNumber: string;
  reason: string;
  correctedBy: number;
  correctedAt: string;
  // Relations
  payment?: Payment;
}

export interface LegalAcceptance {
  id: number;
  userId: number;
  documentType: string;
  documentVersion: string;
  acceptedAt: string;
  ipAddress: string;
  userAgent: string | null;
}

// Tenant Configuration Types
export interface MikrotikCredentials {
  routerId: string;
  host?: string;
  port?: number;
  username?: string;
  password?: string;
}

export interface MpesaCredentials {
  env: string;
  consumerKey: string;
  consumerSecret: string;
  shortcode?: string;
  passkey?: string;
}

export interface AfricasTalkingCredentials {
  apiKey: string;
  username: string;
  senderId?: string;
}

export interface TenantCredentialsData {
  mikrotik: MikrotikCredentials;
  mpesa: MpesaCredentials;
  africastalking: AfricasTalkingCredentials;
}
