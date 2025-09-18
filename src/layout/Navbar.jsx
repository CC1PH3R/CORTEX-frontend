import { useAuth } from '../context/AuthContext';
import { useLayout } from '../context/LayoutContext';
import { Menu, LogOut } from 'lucide-react';
import Logo from '../components/ui/Logo';

const Navbar = () => {
  const { user, logout } = useAuth();
  const { toggleSidebar } = useLayout();

  const handleLogout = () => {
    logout();
  };

  return (
    <nav className="fixed top-0 left-0 right-0 h-16 bg-white border-b border-gray-200 z-40">
      <div className="flex items-center justify-between h-full px-4">
        <div className="flex items-center gap-4">
          <button
            onClick={toggleSidebar}
            className="p-2 text-gray-600 hover:text-gray-800 hover:bg-gray-100 rounded-md transition-colors"
          >
            <Menu size={20} />
          </button>
          <Logo collapsed={false} />
        </div>
        
        <div className="absolute left-1/2 transform -translate-x-1/2">
          <span className="text-gray-600 text-sm">
            Welcome <span className="font-medium text-gray-800">{user?.username || user?.email || 'User'}</span>
          </span>
        </div>
        
        <button
          onClick={handleLogout}
          className="flex items-center gap-2 px-3 py-2 text-sm text-red-600 hover:text-red-800 hover:bg-red-300 rounded-md transition-colors"
        >
          <LogOut size={16} />
          Logout
        </button>
      </div>
    </nav>
  );
};

export default Navbar;