import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import LoadingSpinner from '../components/ui/LoadingSpinner';

// Protected Route component with RBAC
const ProtectedRoute = ({ requireSuperAdmin = false, requireAdmin = false }) => {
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

  // Admin-only routes (allows both ADMIN and SUPER_ADMIN)
  if (requireAdmin && userRole !== 'ADMIN' && userRole !== 'SUPER_ADMIN') {
    console.warn('Access denied: Admin role required');
    return <Navigate to="/dashboard" replace />;
  }

  return user ? <Outlet /> : <Navigate to="/login" replace />;
};

export default ProtectedRoute;