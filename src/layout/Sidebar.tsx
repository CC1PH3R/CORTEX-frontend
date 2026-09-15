import { Link, useLocation } from 'react-router-dom';
import { useLayout } from '../context/LayoutContext';
import { useAuth } from '../context/AuthContext';
import { LayoutDashboard, User, Users, Package, CreditCard, DollarSign, Router, MessageSquareMore, Wallet, Shield, Building2, Activity, Settings, BarChart3, Wifi, Receipt, MessageCircle } from 'lucide-react';
import type { ComponentType } from 'react';

type SidebarTheme = 'admin' | 'super';

interface MenuItem {
  path: string;
  icon: ComponentType<{ size?: number; className?: string }>;
  label: string;
}

interface SidebarStyles {
  sidebar: string;
  active: string;
  activeIcon: string;
  inactive: string;
  inactiveIcon: string;
  footer: string;
  footerTitle: string;
  footerSub: string;
  versionBadge: string;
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
    { path: '/hotspot/packages', icon: Wifi, label: 'Hotspot Packages' },
    { path: '/hotspot/purchases', icon: Receipt, label: 'Hotspot Purchases' },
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
    { path: '/superadmin/feedback', icon: MessageCircle, label: 'Feedback' },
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
      sidebar: 'bg-slate-900 border-slate-700',
      active: 'bg-sky-500 text-white shadow-sm shadow-sky-500/40',
      activeIcon: 'text-white',
      inactive: 'text-slate-400 hover:bg-slate-800 hover:text-slate-100',
      inactiveIcon: 'text-slate-500 group-hover:text-slate-300',
      footer: 'bg-slate-950 border-slate-700',
      footerTitle: 'text-slate-200',
      footerSub: 'text-slate-500',
      versionBadge: 'text-sky-400 bg-sky-500/10 border border-sky-500/20'
    },
    super: {
      sidebar: 'bg-slate-900 border-slate-700',
      active: 'bg-emerald-500 text-white shadow-sm shadow-emerald-500/40',
      activeIcon: 'text-white',
      inactive: 'text-slate-400 hover:bg-slate-800 hover:text-slate-100',
      inactiveIcon: 'text-slate-500 group-hover:text-slate-300',
      footer: 'bg-slate-950 border-slate-700',
      footerTitle: 'text-slate-200',
      footerSub: 'text-slate-500',
      versionBadge: 'text-emerald-400 bg-emerald-500/10 border border-emerald-500/20'
    }
  };

  const styles = themeClasses[theme];

  return (
    <div className={`fixed top-16 left-0 h-[calc(100vh-4rem)] border-r z-30 transition-all duration-300 flex flex-col ${styles.sidebar} ${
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
      <div className={`border-t p-4 ${styles.footer}`}>
        {sidebarCollapsed ? (
          <div className="flex flex-col items-center gap-1">
            <div className={`text-xs font-semibold ${styles.footerSub}`} title="Cortex v1.0.0">
              v1.0
            </div>
            <div className={`text-xs ${styles.footerSub}`} title="Since 2025">
              '25
            </div>
          </div>
        ) : (
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className={`text-xs font-medium ${styles.footerTitle}`}>CortexAutoBill</span>
              <span className={`text-xs font-semibold px-2 py-0.5 rounded ${styles.versionBadge}`}>
                v1.0.0
              </span>
            </div>
            <div className={`text-xs ${styles.footerSub}`}>
              © 2025-{new Date().getFullYear()} • Since 2025
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Sidebar;