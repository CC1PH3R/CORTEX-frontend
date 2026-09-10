import { useState, useRef, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useLayout } from '../context/LayoutContext';
import { useTheme } from '../context/ThemeContext';
import { Link } from 'react-router-dom';
import { Menu, Shield, User, LogOut, Settings, FileText, Sun, Moon, Monitor } from 'lucide-react';
import Logo from '../components/ui/Logo';
import NotificationBell from '../components/NotificationBell';

type NavbarTheme = 'admin' | 'super';

interface ThemeStyles {
  nav: string;
  badge: string;
  button: string;
  menuButton: string;
  userIcon: string;
  menuUserIcon: string;
  menuLink: string;
  dropdownBorder: string;
  text: string;
  subText: string;
}

interface NavbarProps {
  theme?: NavbarTheme;
}

// Navbar component with Role-Based Theming
const Navbar = ({ theme = 'admin' }: NavbarProps) => {
  const { user, logout, isSuperAdmin } = useAuth();
  const { toggleSidebar } = useLayout();
  const { theme: colorMode, toggleTheme } = useTheme();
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
      nav: 'bg-gradient-to-r from-sky-700 via-sky-600 to-sky-500 shadow-lg shadow-sky-600/30',
      badge: 'bg-white/20 text-white border-white/30',
      button: 'text-red-300 hover:text-red-200 hover:bg-white/10',
      menuButton: 'text-white/80 hover:text-white hover:bg-white/15',
      userIcon: 'bg-white/20 text-white hover:bg-white/30',
      menuUserIcon: 'bg-sky-100 text-sky-700 dark:bg-slate-700 dark:text-slate-300',
      menuLink: 'hover:bg-sky-50 dark:hover:bg-slate-700/60',
      dropdownBorder: 'border-sky-300',
      text: 'text-white',
      subText: 'text-sky-100'
    },
    super: {
      nav: 'bg-gradient-to-r from-emerald-700 via-emerald-600 to-emerald-500 shadow-lg shadow-emerald-600/30',
      badge: 'bg-white/20 text-white border-white/30',
      button: 'text-red-300 hover:text-red-200 hover:bg-white/10',
      menuButton: 'text-white/80 hover:text-white hover:bg-white/15',
      userIcon: 'bg-white/20 text-white hover:bg-white/30',
      menuUserIcon: 'bg-emerald-100 text-emerald-700 dark:bg-slate-700 dark:text-slate-300',
      menuLink: 'hover:bg-emerald-50 dark:hover:bg-slate-700/60',
      dropdownBorder: 'border-emerald-300',
      text: 'text-white',
      subText: 'text-emerald-100'
    }
  };

  const styles = themeClasses[theme];

  return (
    <nav className={`fixed top-0 left-0 right-0 h-16 z-40 ${styles.nav}`}>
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
        
        <div className="absolute left-1/2 transform -translate-x-1/2 flex items-center gap-3">
          <span className={`text-sm ${styles.subText}`}>
            Welcome <span className={`font-semibold ${styles.text}`}>{user?.username || user?.email || 'User'}</span>
          </span>
          {isSuperAdmin() && (
            <span className={`flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold border ${styles.badge}`}>
              <Shield size={10} />
              Super Admin
            </span>
          )}
        </div>
        
        <div className="flex items-center gap-2">
          {/* Theme: Light → Dark → System (follows OS) */}
          <button
            onClick={toggleTheme}
            className={`p-2 rounded-md transition-colors ${styles.menuButton}`}
            title={
              colorMode === 'system'
                ? 'Theme: System (matches your device)'
                : colorMode === 'dark'
                ? 'Theme: Dark'
                : 'Theme: Light'
            }
            aria-label={
              colorMode === 'system'
                ? 'Theme is System. Click to switch to Light'
                : colorMode === 'dark'
                ? 'Theme is Dark. Click to switch to System'
                : 'Theme is Light. Click to switch to Dark'
            }
          >
            {colorMode === 'system' ? (
              <Monitor size={18} />
            ) : colorMode === 'dark' ? (
              <Moon size={18} />
            ) : (
              <Sun size={18} />
            )}
          </button>

          {/* Notification Bell (admin only) */}
          {!isSuperAdmin() && <NotificationBell theme={theme} />}
          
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
              <div className={`absolute right-0 mt-2 w-72 bg-white dark:bg-slate-800 rounded-lg shadow-2xl border-2 ${styles.dropdownBorder} py-2 z-50`}>
                {/* User Info Header */}
                <div className="px-4 py-3 border-b border-gray-100 dark:border-slate-700">
                  <div className="flex items-center gap-3">
                    <div className={`p-3 rounded-full ${styles.menuUserIcon}`}>
                      <User size={24} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-gray-900 dark:text-slate-100 truncate">
                        {user?.username || 'User'}
                      </p>
                      <p className="text-xs text-gray-500 dark:text-slate-400 truncate">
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
                    className={`flex items-center gap-3 px-4 py-2 text-sm text-gray-700 dark:text-slate-300 ${styles.menuLink} transition-colors`}
                  >
                    <Settings size={16} className="text-gray-500 dark:text-slate-500" />
                    {theme === 'super' ? 'System' : 'Account'}
                  </Link>
                  <Link
                    to={theme === 'super' ? '/superadmin/audit' : '/activity-logs'}
                    onClick={() => setShowUserMenu(false)}
                    className={`flex items-center gap-3 px-4 py-2 text-sm text-gray-700 dark:text-slate-300 ${styles.menuLink} transition-colors`}
                  >
                    <FileText size={16} className="text-gray-500 dark:text-slate-500" />
                    {theme === 'super' ? 'Logs' : 'Logs'}
                  </Link>
                </div>

                {/* Logout Button */}
                <div className="border-t border-gray-100 dark:border-slate-700 pt-1 mt-1">
                  <button
                    onClick={() => {
                      setShowUserMenu(false);
                      handleLogout();
                    }}
                    className="flex items-center gap-3 w-full px-4 py-2 text-sm text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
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