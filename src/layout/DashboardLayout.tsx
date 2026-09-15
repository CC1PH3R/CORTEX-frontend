import { Outlet } from 'react-router-dom';
import { useLayout } from '../context/LayoutContext';
import { useAuth } from '../context/AuthContext';
import { EventStreamProvider } from '../context/EventStreamContext';
import { NotificationRealtimeBridge } from '../context/NotificationRealtimeBridge';
import { useRealtimeQueryInvalidation } from '../hooks/useRealtimeQueryInvalidation';
import { useRealtimeReconnectInvalidation } from '../hooks/useRealtimeReconnectInvalidation';
import Navbar from './Navbar';
import Sidebar from './Sidebar';
import UrgentNotificationCenter from '../components/UrgentNotificationCenter';
import UnpaidBillingBanner from '../components/UnpaidBillingBanner';
import FeedbackWidget from '../components/FeedbackWidget';

function RealtimeQueryBridge() {
  useRealtimeQueryInvalidation();
  useRealtimeReconnectInvalidation();
  return null;
}

// Dashboard Layout with Theme Integration based on user role
const DashboardLayout = () => {
  const { sidebarCollapsed } = useLayout();
  const { isSuperAdmin, isAdmin } = useAuth();

  // Determine theme based on role (isSuperAdmin is a function)
  const theme = isSuperAdmin?.() ? 'super' : 'admin';

  return (
    <EventStreamProvider>
      <RealtimeQueryBridge />
      <NotificationRealtimeBridge />
      <div className="min-h-screen bg-gray-50 dark:bg-slate-900">
        <Navbar theme={theme} />
        <Sidebar theme={theme} />

        <main
          className={`pt-16 transition-all duration-300 ${
            sidebarCollapsed ? 'ml-16' : 'ml-64'
          }`}
        >
          <div className="p-6">
            {isAdmin?.() && <UnpaidBillingBanner />}
            <UrgentNotificationCenter />
            <Outlet />
          </div>
        </main>
        {isAdmin?.() && <FeedbackWidget />}
      </div>
    </EventStreamProvider>
  );
};

export default DashboardLayout;
