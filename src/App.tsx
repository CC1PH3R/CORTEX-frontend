import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { TierProvider } from './context/TierContext';
import { NotificationProvider } from './context/NotificationContext';
import { Toaster } from 'react-hot-toast';
import { LayoutProvider } from './context/LayoutContext';
import { ThemeProvider } from './context/ThemeContext';
import ProtectedRoute from './routes/ProtectedRoute';
import DashboardLayout from './layout/DashboardLayout';
import { Analytics } from '@vercel/analytics/react';
import { SpeedInsights } from '@vercel/speed-insights/react';
import { extractPortalSubdomain } from './utils/portalHost';

import Login from './pages/Login';
import ForgotPassword from './pages/ForgotPassword';
import ResetPassword from './pages/ResetPassword';
import HotspotPortal from './pages/customer/HotspotPortal';

// Admin pages
import Dashboard from './pages/admin/Dashboard/Dashboard';
import Clients from './pages/admin/clients/Clients';
import Packages from './pages/admin/packages/Packages';
import Subscriptions from './pages/admin/subscriptions/Subscriptions';
import Transactions from './pages/admin/transactions/Transactions';
import Mikrotik from './pages/admin/mikrotik/Mikrotik';
import SMS from './pages/admin/sms/SMS';
import BulkSMS from './pages/admin/sms/BulkSMS';
import CreditLedger from './pages/admin/creditLedger/CreditLedger';
import HotspotPackages from './pages/admin/hotspot/HotspotPackages';
import HotspotPurchases from './pages/admin/hotspot/HotspotPurchases';
import Account from './pages/admin/account/Account';
import ActivityLogs from './pages/admin/activityLogs/ActivityLogs';

// SuperAdmin pages
import SuperAdminDashboard from './pages/superadmin/dashboard/Dashboard';
import TenantList from './pages/superadmin/tenants/TenantList';
import TenantOnboarding from './pages/superadmin/tenants/TenantOnboarding';
import TenantSettings from './pages/superadmin/tenants/TenantSettings';
import SystemHealth from './pages/superadmin/SystemHealth/SystemHealth';
import PlatformBilling from './pages/superadmin/PlatformBilling/PlatformBilling';
import PlatformAnalytics from './pages/superadmin/PlatformAnalytics/PlatformAnalytics';
import JobQueues from './pages/superadmin/JobQueues/JobQueues';
import AuditLogs from './pages/superadmin/AuditLogs/AuditLogs';
import FeedbackInbox from './pages/superadmin/feedback/FeedbackInbox';

function AdminApp(): React.JSX.Element {
  return (
    <ThemeProvider>
      <AuthProvider>
        <TierProvider>
          <NotificationProvider>
            <LayoutProvider>
              <BrowserRouter>
                <Routes>
                  {/* Public routes */}
                  <Route path="/" element={<Navigate to="/login" replace />} />
                  <Route path="/login" element={<Login />} />
                  <Route path="/forgot-password" element={<ForgotPassword />} />
                  <Route path="/reset-password" element={<ResetPassword />} />

                  {/* Protected routes with dashboard layout */}
                  <Route element={<ProtectedRoute />}>
                    <Route element={<DashboardLayout />}>
                      {/* Admin routes */}
                      <Route path="/dashboard" element={<Dashboard />} />
                      <Route path="/clients" element={<Clients />} />
                      <Route path="/packages" element={<Packages />} />
                      <Route path="/subscriptions" element={<Subscriptions />} />
                      <Route path="/transactions" element={<Transactions />} />
                      <Route path="/mikrotik" element={<Mikrotik />} />
                      <Route path="/sms" element={<SMS />} />
                      <Route path="/sms/bulk" element={<BulkSMS />} />
                      <Route path="/credit-ledger" element={<CreditLedger />} />
                      <Route path="/hotspot/packages" element={<HotspotPackages />} />
                      <Route path="/hotspot/purchases" element={<HotspotPurchases />} />
                      <Route path="/activity-logs" element={<ActivityLogs />} />
                      <Route path="/account" element={<Account />} />

                      {/* SuperAdmin routes (SUPER_ADMIN only) */}
                      <Route element={<ProtectedRoute requireSuperAdmin />}>
                        <Route path="/superadmin/dashboard" element={<SuperAdminDashboard />} />
                        <Route path="/superadmin/tenants" element={<TenantList />} />
                        <Route path="/superadmin/tenants/new" element={<TenantOnboarding />} />
                        <Route
                          path="/superadmin/tenants/:tenantId/settings"
                          element={<TenantSettings />}
                        />
                        <Route path="/superadmin/system" element={<SystemHealth />} />
                        <Route path="/superadmin/billing" element={<PlatformBilling />} />
                        <Route path="/superadmin/analytics" element={<PlatformAnalytics />} />
                        <Route path="/superadmin/queues" element={<JobQueues />} />
                        <Route path="/superadmin/feedback" element={<FeedbackInbox />} />
                        <Route path="/superadmin/audit" element={<AuditLogs />} />
                      </Route>
                    </Route>
                  </Route>

                  {/* Redirect all other routes */}
                  <Route path="*" element={<Navigate to="/login" replace />} />
                </Routes>

                <Toaster
                  position="top-right"
                  containerStyle={{ top: 70 }}
                  toastOptions={{
                    duration: 4000,
                    style: {
                      background: 'var(--toast-bg)',
                      color: 'var(--toast-text)',
                      border: '1px solid var(--toast-border)',
                      borderRadius: '8px',
                      fontSize: '0.875rem',
                      padding: '12px 16px',
                      boxShadow:
                        '0 10px 15px -3px rgba(0,0,0,0.12),0 4px 6px -2px rgba(0,0,0,0.07)',
                    },
                    success: {
                      style: {
                        background: 'var(--toast-success-bg)',
                        color: 'var(--toast-success-text)',
                        border: '1px solid var(--toast-success-border)',
                      },
                    },
                    error: {
                      style: {
                        background: 'var(--toast-error-bg)',
                        color: 'var(--toast-error-text)',
                        border: '1px solid var(--toast-error-border)',
                      },
                    },
                    loading: {
                      style: {
                        background: 'var(--toast-loading-bg)',
                        color: 'var(--toast-loading-text)',
                        border: '1px solid var(--toast-loading-border)',
                      },
                    },
                  }}
                />
              </BrowserRouter>
            </LayoutProvider>
          </NotificationProvider>
        </TierProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}

function App(): React.JSX.Element {
  const portalSubdomain = extractPortalSubdomain(window.location.hostname);

  return (
    <>
      <Analytics />
      <SpeedInsights />
      {portalSubdomain ? (
        <HotspotPortal subdomain={portalSubdomain} />
      ) : (
        <AdminApp />
      )}
    </>
  );
}

export default App;