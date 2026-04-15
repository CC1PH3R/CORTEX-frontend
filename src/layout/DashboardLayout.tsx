import { Outlet } from 'react-router-dom';
import { useLayout } from '../context/LayoutContext';
import { useAuth } from '../context/AuthContext';
import Navbar from './Navbar';
import Sidebar from './Sidebar';
import UrgentNotificationCenter from '../components/UrgentNotificationCenter';

// Dashboard Layout with Theme Integration based on user role
const DashboardLayout = () => {
  const { sidebarCollapsed } = useLayout();
  const { isSuperAdmin } = useAuth();

  // Determine theme based on role (isSuperAdmin is a function)
  const theme = isSuperAdmin?.() ? 'super' : 'admin';

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-slate-900">
      <Navbar theme={theme} />
      <Sidebar theme={theme} />
      
      <main 
        className={`pt-16 transition-all duration-300 ${
          sidebarCollapsed ? 'ml-16' : 'ml-64'
        }`}
      >
        <div className="p-6">
          <UrgentNotificationCenter />
          <Outlet />
        </div>
      </main>
    </div>
  );
};

export default DashboardLayout;