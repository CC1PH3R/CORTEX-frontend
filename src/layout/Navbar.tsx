import { useState, useRef, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useLayout } from '../context/LayoutContext';
import { Link } from 'react-router-dom';
import { Menu, Shield, User, LogOut, Settings, FileText } from 'lucide-react';
import Logo from '../components/ui/Logo';
import NotificationBell from '../components/NotificationBell';

type NavbarTheme = 'admin' | 'super';

interface ThemeStyles {
  badge: string;
  button: string;
  menuButton: string;
  userIcon: string;
  menuLink: string;
}

interface NavbarProps {
  theme?: NavbarTheme;
}

// Navbar component with Role-Based Theming
const Navbar = ({ theme = 'admin' }: NavbarProps) => {
  const { user, logout, isSuperAdmin } = useAuth();
  const { toggleSidebar } = useLayout();
  const [showUserMenu, setShowUserMenu] = useState(false);
  const userMenuRef = useRef<HTMLDivElement>(null);

  const handleLogout = () => {
    logout();
  };

  // Close menu when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (userMenuRef.current && !userMenuRef.current.contains(event.target as Node)) {
        setShowUserMenu(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Theme-specific colors
  const themeClasses: Record<NavbarTheme, ThemeStyles> = {
    admin: {
      badge: 'bg-blue-100 text-blue-700 border-blue-200',
      button: 'text-red-600 hover:text-red-800 hover:bg-red-50',
      menuButton: 'text-gray-600 hover:text-blue-600 hover:bg-blue-50',
      userIcon: 'bg-blue-100 text-blue-600 hover:bg-blue-200',
      menuLink: 'hover:bg-blue-50'
    },
    super: {
      badge: 'bg-green-100 text-green-700 border-green-200',
      button: 'text-red-600 hover:text-red-800 hover:bg-red-50',
      menuButton: 'text-gray-600 hover:text-green-600 hover:bg-green-50',
      userIcon: 'bg-green-100 text-green-600 hover:bg-green-200',
      menuLink: 'hover:bg-green-50'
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
          
          {/* User Profile Menu */}
          <div className="relative" ref={userMenuRef}>
            <button
              onClick={() => setShowUserMenu(!showUserMenu)}
              className={`p-2 rounded-full transition-colors ${styles.userIcon}`}
              title="Account"
            >
              <User size={20} />
            </button>

            {/* Dropdown Menu */}
            {showUserMenu && (
              <div className="absolute right-0 mt-2 w-72 bg-white rounded-lg shadow-lg border border-gray-200 py-2 z-50">
                {/* User Info Header */}
                <div className="px-4 py-3 border-b border-gray-100">
                  <div className="flex items-center gap-3">
                    <div className={`p-3 rounded-full ${styles.userIcon}`}>
                      <User size={24} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-gray-900 truncate">
                        {user?.username || 'User'}
                      </p>
                      <p className="text-xs text-gray-500 truncate">
                        {user?.email || 'No email'}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Menu Links */}
                <div className="py-1">
                  <Link
                    to={theme === 'super' ? '/superadmin/system' : '/account'}
                    onClick={() => setShowUserMenu(false)}
                    className={`flex items-center gap-3 px-4 py-2 text-sm text-gray-700 ${styles.menuLink} transition-colors`}
                  >
                    <Settings size={16} className="text-gray-500" />
                    {theme === 'super' ? 'System' : 'Account'}
                  </Link>
                  <Link
                    to={theme === 'super' ? '/superadmin/audit' : '/activity-logs'}
                    onClick={() => setShowUserMenu(false)}
                    className={`flex items-center gap-3 px-4 py-2 text-sm text-gray-700 ${styles.menuLink} transition-colors`}
                  >
                    <FileText size={16} className="text-gray-500" />
                    {theme === 'super' ? 'Logs' : 'Logs'}
                  </Link>
                </div>

                {/* Logout Button */}
                <div className="border-t border-gray-100 pt-1 mt-1">
                  <button
                    onClick={() => {
                      setShowUserMenu(false);
                      handleLogout();
                    }}
                    className="flex items-center gap-3 w-full px-4 py-2 text-sm text-red-600 hover:bg-red-50 transition-colors"
                  >
                    <LogOut size={16} />
                    Sign out
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;