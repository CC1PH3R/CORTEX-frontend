import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import LoadingSpinner from '../components/ui/LoadingSpinner';

interface ProtectedRouteProps {
  requireSuperAdmin?: boolean;
  requireAdmin?: boolean;
}

// Protected Route component with RBAC
const ProtectedRoute = ({ requireSuperAdmin = false, requireAdmin = false }: ProtectedRouteProps) => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <LoadingSpinner size="lg" text="Authenticating..." />
      </div>
    );
  }

  // Not authenticated - redirect to login
  if (!user) {
    return <Navigate to="/login" replace />;
  }

  // Check role-based access
  const userRole = user.role;

  // SuperAdmin-only routes
  if (requireSuperAdmin && userRole !== 'SUPER_ADMIN') {
    console.warn('Access denied: SuperAdmin role required');
    return <Navigate to="/dashboard" replace />;
  }

  // Admin-only routes (excluding SuperAdmin)
  if (requireAdmin && userRole !== 'ADMIN') {
    console.warn('Access denied: Admin role required');
    return <Navigate to="/superadmin/dashboard" replace />;
  }

  return user ? <Outlet /> : <Navigate to="/login" replace />;
};

export default ProtectedRoute;