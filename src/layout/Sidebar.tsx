import { Link, useLocation } from 'react-router-dom';
import { useLayout } from '../context/LayoutContext';
import { useAuth } from '../context/AuthContext';
import { LayoutDashboard, User, Users, Package, CreditCard, DollarSign, Router, MessageSquareMore, Wallet, Shield, Building2, Activity, Settings, BarChart3 } from 'lucide-react';
import type { ComponentType } from 'react';

type SidebarTheme = 'admin' | 'super';

interface MenuItem {
  path: string;
  icon: ComponentType<{ size?: number; className?: string }>;
  label: string;
}

interface SidebarStyles {
  active: string;
  activeIcon: string;
  inactive: string;
  inactiveIcon: string;
}

interface SidebarProps {
  theme?: SidebarTheme;
}

// SIdebar component with Role-Based Menu Items
const Sidebar = ({ theme = 'admin' }: SidebarProps) => {
  const { sidebarCollapsed } = useLayout();
  const { isSuperAdmin } = useAuth();
  const location = useLocation();

  const adminMenuItems: MenuItem[] = [
    { path: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
    { path: '/mikrotik', icon: Router, label: 'MikroTik' },
    { path: '/packages', icon: Package, label: 'Packages' },
    { path: '/clients', icon: Users, label: 'Clients' },
    { path: '/transactions', icon: DollarSign, label: 'Payments' },
    { path: '/subscriptions', icon: CreditCard, label: 'Subscriptions' },
    { path: '/credit-ledger', icon: Wallet, label: 'Credit Ledger' },
    { path: '/sms', icon: MessageSquareMore, label: 'SMS' },
    { path: '/account', icon: User, label: 'Account' },
    { path: '/activity-logs', icon: Shield, label: 'Activity Logs'},
  ];

  const superAdminMenuItems: MenuItem[] = [
    { path: '/superadmin/dashboard', icon: LayoutDashboard, label: 'Overview' },
    { path: '/superadmin/tenants', icon: Building2, label: 'Tenants' },
    { path: '/superadmin/system', icon: Settings, label: 'System Health' },
    { path: '/superadmin/billing', icon: DollarSign, label: 'Platform Billing' },
    { path: '/superadmin/analytics', icon: BarChart3, label: 'Analytics' },
    { path: '/superadmin/queues', icon: Activity, label: 'Job Queues' },
    { path: '/superadmin/audit', icon: Shield, label: 'Audit Logs' }
  ];

  // Select menu items based on role
  const menuItems = isSuperAdmin() ? superAdminMenuItems : adminMenuItems;

  const isActiveRoute = (path: string): boolean => {
    return location.pathname === path;
  };

  // Theme-specific colors
  const themeClasses: Record<SidebarTheme, SidebarStyles> = {
    admin: {
      active: 'bg-blue-50 text-blue-700 border-r-2 border-blue-700',
      activeIcon: 'text-blue-700',
      inactive: 'text-gray-600 hover:bg-gray-50 hover:text-gray-800',
      inactiveIcon: 'text-gray-500 group-hover:text-gray-700'
    },
    super: {
      active: 'bg-green-50 text-green-700 border-r-2 border-green-700',
      activeIcon: 'text-green-700',
      inactive: 'text-gray-600 hover:bg-gray-50 hover:text-gray-800',
      inactiveIcon: 'text-gray-500 group-hover:text-gray-700'
    }
  };

  const styles = themeClasses[theme];

  return (
    <div className={`fixed top-16 left-0 h-[calc(100vh-4rem)] bg-white border-r border-gray-200 z-30 transition-all duration-300 flex flex-col ${
      sidebarCollapsed ? 'w-16' : 'w-64'
    }`}>
      {/* Nav Menu */}
      <nav className="flex-1 py-4 overflow-y-auto">
        <ul className="space-y-1 px-2">
          {menuItems.map((item) => {
            const IconComponent = item.icon;
            const isActive = isActiveRoute(item.path);
            
            return (
              <li key={item.path}>
                <Link
                  to={item.path}
                  className={`flex items-center gap-3 px-3 py-2.5 rounded-lg transition-colors group ${
                    isActive ? styles.active : styles.inactive
                  }`}
                  title={sidebarCollapsed ? item.label : ''}
                >
                  <IconComponent 
                    size={20}
                    className={isActive ? styles.activeIcon : styles.inactiveIcon}
                  />
                  {!sidebarCollapsed && (
                    <span className="font-medium text-sm">{item.label}</span>
                  )}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      {/* Footer - Essentials */}
      <div className="border-t border-gray-200 p-4 bg-gray-50">
        {sidebarCollapsed ? (
          <div className="flex flex-col items-center gap-1">
            <div className="text-xs font-semibold text-gray-400" title="Cortex v1.0.0">
              v1.0
            </div>
            <div className="text-xs text-gray-400" title="Since 2025">
              '25
            </div>
          </div>
        ) : (
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-gray-900">CortexAutoBill</span>
              <span className="text-xs font-semibold text-gray-500 bg-gray-200 px-2 py-0.5 rounded">
                v1.0.0
              </span>
            </div>
            <div className="text-xs text-gray-500">
              © 2025-{new Date().getFullYear()} • Since 2025
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Sidebar;