import { useAuth } from '../context/AuthContext';
import { useLayout } from '../context/LayoutContext';
import { Menu, LogOut, Shield } from 'lucide-react';
import Logo from '../components/ui/Logo';
import NotificationBell from '../components/NotificationBell';

// Navbar component with Role-Based Theming
const Navbar = ({ theme = 'admin' }) => {
  const { user, logout, isSuperAdmin } = useAuth();
  const { toggleSidebar } = useLayout();

  const handleLogout = () => {
    logout();
  };

  // Theme-specific colors
  const themeClasses = {
    admin: {
      badge: 'bg-orange-100 text-orange-700 border-orange-200',
      button: 'text-red-600 hover:text-red-800 hover:bg-red-50',
      menuButton: 'text-gray-600 hover:text-orange-600 hover:bg-orange-50'
    },
    super: {
      badge: 'bg-green-100 text-green-700 border-green-200',
      button: 'text-red-600 hover:text-red-800 hover:bg-red-50',
      menuButton: 'text-gray-600 hover:text-green-600 hover:bg-green-50'
    }
  };

  const styles = themeClasses[theme];

  return (
    <nav className="fixed top-0 left-0 right-0 h-16 bg-white border-b border-gray-200 z-40">
      <div className="flex items-center justify-between h-full px-4">
        <div className="flex items-center gap-4">
          <button
            onClick={toggleSidebar}
            className={`p-2 rounded-md transition-colors ${styles.menuButton}`}
          >
            <Menu size={20} />
          </button>
          <Logo collapsed={false} theme={theme} />
        </div>
        
        <div className="absolute left-1/2 transform -translate-x-1/2">
          <span className="text-gray-600 text-sm">
            Welcome <span className="font-medium text-gray-800">{user?.username || user?.email || 'User'}</span>
          </span>
          {isSuperAdmin() && (
            <span className={`flex items-center gap-1 px-2 py-1 rounded-md text-xs font-medium border ${styles.badge}`}>
              <Shield size={12} />
              Super Admin
            </span>
          )}
        </div>
        
        <div className="flex items-center gap-2">
          {/* Notification Bell */}
          <NotificationBell theme={theme} />
          
          {/* Logout Button */}
          <button
            onClick={handleLogout}
            className="flex items-center gap-2 px-3 py-2 text-sm text-red-600 hover:text-red-800 hover:bg-red-300 rounded-md transition-colors"
          >
            <LogOut size={16} />
            Logout
          </button>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;