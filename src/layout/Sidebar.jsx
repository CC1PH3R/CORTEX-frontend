import { Link, useLocation } from 'react-router-dom';
import { useLayout } from '../context/LayoutContext';
import { LayoutDashboard, User, Users, Package, CreditCard, DollarSign, Router, MessageSquareMore, Wallet, Shield } from 'lucide-react';

const Sidebar = () => {
  const { sidebarCollapsed } = useLayout();
  const location = useLocation();

  const menuItems = [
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

  const isActiveRoute = (path) => {
    return location.pathname === path;
  };

  return (
    <div className={`fixed top-16 left-0 h-[calc(100vh-4rem)] bg-white border-r border-gray-200 z-30 transition-all duration-300 ${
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
                    isActive
                      ? 'bg-blue-50 text-blue-700 border-r-2 border-blue-700'
                      : 'text-gray-600 hover:bg-gray-50 hover:text-gray-800'
                  }`}
                  title={sidebarCollapsed ? item.label : ''}
                >
                  <IconComponent 
                    size={20}
                    className={`${
                      isActive ? 'text-blue-700' : 'text-gray-500 group-hover:text-gray-700'
                    }`}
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
    </div>
  );
};

export default Sidebar;