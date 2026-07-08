import { createContext, useState, useEffect, useContext, type ReactNode } from 'react';
import axios from 'axios';
import api, { initializeTokenRefresh } from '../api/axios';
import legalService from '../services/admin/legal.service';
import { Sentry } from '@/lib/sentry';
import type { UserRole } from '../types';

type SentryUserContext = {
  id: number | string;
  role?: UserRole | string;
  tenantId?: number | null;
  username?: string;
};

const setSentryUserContext = (userData: SentryUserContext): void => {
  if (userData.id == null) return;

  Sentry.setUser({
    id: String(userData.id),
    username: userData.username,
  });

  if (userData.role) {
    Sentry.setTag('role', String(userData.role));
  }

  if (userData.tenantId != null) {
    Sentry.setTag('tenant_id', String(userData.tenantId));
  } else {
    Sentry.setTag('tenant_id', 'none');
  }
};

const clearSentryUserContext = (): void => {
  Sentry.setUser(null);
  Sentry.setTag('role', '');
  Sentry.setTag('tenant_id', '');
};

interface AuthUser {
  id: number;
  email: string;
  role: UserRole;
  tenantId: number | null;
  username: string;
  requiresLegalAcceptance?: boolean;
  token: string;
  [key: string]: unknown;
}

interface AuthContextValue {
  user: AuthUser | null;
  loading: boolean;
  requiresLegalAcceptance: boolean;
  requestOTP: (email: string, password: string) => Promise<{ success: boolean; message?: string; requiresOTP?: boolean }>;
  verifyOTP: (email: string, otp: string) => Promise<{ success: boolean; message?: string; requiresLegalAcceptance?: boolean; isSuperAdmin?: boolean; redirectTo?: string }>;
  requestPasswordReset: (email: string) => Promise<{ success: boolean; message?: string }>;
  verifyResetToken: (token: string) => Promise<{ valid: boolean; email?: string; error?: string }>;
  resetPassword: (token: string, newPassword: string) => Promise<{ success: boolean; message?: string; error?: string }>;
  logout: () => Promise<void>;
  checkAuth: () => Promise<void>;
  checkLegalAcceptance: () => Promise<{ requiresAcceptance: boolean }>;
  completeLegalAcceptance: () => void;
  isSuperAdmin: () => boolean;
  isAdmin: () => boolean;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [requiresLegalAcceptance, setRequiresLegalAcceptance] = useState(false);

  useEffect(() => {
    checkAuth();
  }, []);

  const checkAuth = async () => {
    try {
      const token = localStorage.getItem('token');
      if (token) {
        api.defaults.headers.common['Authorization'] = `Bearer ${token}`;
        const userData = JSON.parse(localStorage.getItem('userData') || '{}');
        setUser({ ...userData, token });
        setSentryUserContext(userData);

        // Initialize proactive token refresh
        initializeTokenRefresh(token);

        // Check legal acceptance status(admins only)
        if (userData.role === 'ADMIN') {
          await checkLegalAcceptance();
        }
      }
    } catch (error) {
      console.error('Auth check failed:', error);
      clearAuthData();
    } finally {
      setLoading(false);
    }
  };

  // Helper: Clear all auth-related data
  const clearAuthData = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('userData');
    delete api.defaults.headers.common['Authorization'];
    setUser(null);
    setRequiresLegalAcceptance(false);
    clearSentryUserContext();
  };

  /**
   * Check if user needs to accept legal documents
   * Only applies to ADMIN role, not SUPER_ADMIN
   */
  const checkLegalAcceptance = async () => {
    try {
      const result = await legalService.checkAcceptance();
      setRequiresLegalAcceptance(result.requiresAcceptance);
      return result;
    } catch (error) {
      console.error('Failed to check legal acceptance:', error);
      // Don't block login on error, just log it
      return { requiresAcceptance: false };
    }
  };

  /**
   * Step 1: Request OTP code
   * Validates credentials and sends OTP to email
   */
  const requestOTP = async (email: string, password: string) => {
    try {
      const response = await api.post('/auth/login/request-otp', { 
        email, 
        password 
      });
      
      return { 
        success: true, 
        message: response.data.message,
        requiresOTP: response.data.requiresOTP 
      };
      
    } catch (error) {
      console.error('OTP request failed:', error);
      
      if (axios.isAxiosError(error)) {
        // Handle rate limiting
        if (error.response?.status === 429) {
          return { 
            success: false, 
            message: error.response.data.error 
          };
        }
        
        return { 
          success: false, 
          message: error.response?.data?.error || 'Failed to send verification code. Please check your credentials.' 
        };
      }
      
      return { 
        success: false, 
        message: 'Failed to send verification code. Please check your credentials.' 
      };
    }
  };

  /**
   * Step 2: Verify OTP and complete login
   * Validates OTP code and returns auth tokens
   * Routes based on user role
   */
  const verifyOTP = async (email: string, otp: string) => {
    try {
      const response = await api.post('/auth/login/verify-otp', { 
        email, 
        otp 
      });
      
      const { accessToken, user: userData } = response.data;
      
      if (!accessToken) {
        throw new Error('Authentication token missing from response');
      }

      // Store auth data
      localStorage.setItem('token', accessToken);
      localStorage.setItem('userData', JSON.stringify(userData));
      
      // Set axios defaults
      api.defaults.headers.common['Authorization'] = `Bearer ${accessToken}`;
      
      setUser({ ...userData, token: accessToken });
      setSentryUserContext(userData);

      // Initialize proactive token refresh
      initializeTokenRefresh(accessToken);

      // Role-based flow
      const isSuperAdmin = userData.role === 'SUPER_ADMIN';
      if (isSuperAdmin) {
        return {
          success: true,
          requiresLegalAcceptance: false,
          isSuperAdmin: true,
          redirectTo: '/superadmin/dashboard'
        };
      } else {
        // Admin: Check legal acceptance after successful login
        const legalCheck = await checkLegalAcceptance();
        
        return { 
          success: true,
          requiresLegalAcceptance: legalCheck.requiresAcceptance,
          isSuperAdmin: false,
          redirectTo: '/mikrotik'
        };
      }
      
    } catch (error) {
      console.error('OTP verification failed:', error);
      return { 
        success: false, 
        message: axios.isAxiosError(error)
          ? error.response?.data?.error || 'Invalid or expired verification code. Please try again.'
          : 'Invalid or expired verification code. Please try again.' 
      };
    }
  };

  /**
   * Request password reset
   * Sends reset link to email
   */
  const requestPasswordReset = async (email: string) => {
    try {
      const response = await api.post('/auth/password-reset/request', { email });
      
      return {
        success: true,
        message: response.data.message
      };
    } catch (error) {
      console.error('Password reset request failed:', error);
      
      if (axios.isAxiosError(error)) {
        // Handle rate limiting
        if (error.response?.status === 429) {
          return {
            success: false,
            message: error.response.data.error
          };
        }
        
        return {
          success: false,
          message: error.response?.data?.error || 'Failed to send reset link. Please try again.'
        };
      }
      
      return {
        success: false,
        message: 'Failed to send reset link. Please try again.'
      };
    }
  };

  /**
   * Verify reset token
   * Checks if token is valid before showing reset form
   */
  const verifyResetToken = async (token: string) => {
    try {
      const response = await api.get(`/auth/password-reset/verify/${token}`);
      
      return {
        valid: response.data.valid,
        email: response.data.email
      };
    } catch (error) {
      console.error('Token verification failed:', error);
      
      return {
        valid: false,
        error: axios.isAxiosError(error)
          ? error.response?.data?.error || 'Invalid or expired reset token'
          : 'Invalid or expired reset token'
      };
    }
  };

  /**
   * Reset password with token
   * Updates user password
   */
  const resetPassword = async (token: string, newPassword: string) => {
    try {
      const response = await api.post('/auth/password-reset/reset', {
        token,
        newPassword
      });
      
      return {
        success: true,
        message: response.data.message
      };
    } catch (error) {
      console.error('Password reset failed:', error);
      
      return {
        success: false,
        error: axios.isAxiosError(error)
          ? error.response?.data?.error || 'Failed to reset password. Please try again.'
          : 'Failed to reset password. Please try again.'
      };
    }
  };

  // Mark legal acceptance as complete
  const completeLegalAcceptance = () => {
    setRequiresLegalAcceptance(false);
  };

  // Logout user - Clears all auth data and redirects to login
  const logout = async () => {
    try {
      // Call backend logout to clear refresh token cookie (use relative path)
      await api.post('/auth/logout');
    } catch (error) {
      console.error('Logout API call failed:', error);
    } finally {
      clearAuthData();      
      window.location.href = '/login';
    }
  };

  // Utility: Check if current user is SuperAdmin
  const isSuperAdmin = () => {
    return user?.role === 'SUPER_ADMIN';
  };

  // Utility: Check if current user is Admin
  const isAdmin = () => {
    return user?.role === 'ADMIN';
  };

  const value = { 
    user,
    loading,
    requiresLegalAcceptance,
    requestOTP,
    verifyOTP,
    requestPasswordReset,
    verifyResetToken,
    resetPassword,
    logout,
    checkAuth,
    checkLegalAcceptance,
    completeLegalAcceptance,
    isSuperAdmin,
    isAdmin
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};