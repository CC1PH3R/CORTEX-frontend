import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { NotificationProvider } from './context/NotificationContext';
import { Toaster } from 'react-hot-toast';
import { LayoutProvider } from './context/LayoutContext';
import ProtectedRoute from './routes/ProtectedRoute';
import DashboardLayout from './layout/DashboardLayout';
import { Analytics } from '@vercel/analytics/react';
import { SpeedInsights } from '@vercel/speed-insights/react';

import Home from './pages/Home';
import Login from './pages/Login';
import ForgotPassword from './pages/ForgotPassword';
import ResetPassword from './pages/ResetPassword';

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

function App(): React.JSX.Element {
  return (
    <>
      <Analytics />
      <SpeedInsights />
      
      <AuthProvider>
        <NotificationProvider>
          <LayoutProvider>
            <BrowserRouter>
              <Routes>
                {/* Public routes */}
                <Route path="/" element={<Home />} />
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
                  <Route path="/activity-logs" element={<ActivityLogs/>} />
                  <Route path="/account" element={<Account />} />

                  {/* SuperAdmin routes (SUPER_ADMIN only) */}
                  <Route element={<ProtectedRoute requireSuperAdmin />}>
                    <Route path="/superadmin/dashboard" element={<SuperAdminDashboard />} />
                    <Route path="/superadmin/tenants" element={<TenantList />} />
                    <Route path="/superadmin/tenants/new" element={<TenantOnboarding />} />
                    <Route path="/superadmin/tenants/:tenantId/settings" element={<TenantSettings />} />
                    <Route path="/superadmin/system" element={<SystemHealth />} />
                    <Route path="/superadmin/billing" element={<PlatformBilling />} />
                    <Route path="/superadmin/analytics" element={<PlatformAnalytics />} />
                    <Route path="/superadmin/queues" element={<JobQueues />} />
                    <Route path="/superadmin/audit" element={<AuditLogs />} />
                  </Route>
                </Route>
              </Route>

              {/* Redirect all other routes */}
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>

            <Toaster
              position="top-right"
              containerStyle={{ top: 70 }}
              toastOptions={{
                duration: 4000,
                className: 'bg-white text-gray-700 text-sm px-4 py-3 rounded-lg border border-gray-200 shadow-lg',
                success: {
                  className: 'bg-green-50 border-green-200 text-green-800 [&>div>svg]:text-green-500',
                },
                error: {
                  className: 'bg-red-50 border-red-200 text-red-800 [&>div>svg]:text-red-500',
                },
                loading: { 
                  className: 'bg-blue-50 border-blue-200 text-blue-800 [&>div>svg]:text-blue-500'
                },
              }}
            />
          </BrowserRouter>
        </LayoutProvider>
      </NotificationProvider>
      </AuthProvider>
    </>
  );
}

export default App;