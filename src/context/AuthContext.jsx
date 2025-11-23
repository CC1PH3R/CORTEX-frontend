import { createContext, useState, useEffect, useContext } from 'react';
import api from '../api/axios';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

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
      }
    } catch (error) {
      console.error('Auth check failed:', error);
      localStorage.removeItem('token');
      localStorage.removeItem('userData');
      delete api.defaults.headers.common['Authorization'];
    } finally {
      setLoading(false);
    }
  };

  /**
   * Step 1: Request OTP code
   * Validates credentials and sends OTP to email
   */
  const requestOTP = async (email, password) => {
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
  };

  /**
   * Step 2: Verify OTP and complete login
   * Validates OTP code and returns auth tokens
   */
  const verifyOTP = async (email, otp) => {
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
      
      return { success: true };
      
    } catch (error) {
      console.error('OTP verification failed:', error);
      return { 
        success: false, 
        message: error.response?.data?.error || 'Invalid or expired verification code. Please try again.' 
      };
    }
  };
 
  const register = async (username, email, password) => {
    try {
      setLoading(true);
      const response = await api.post('/auth/register', {
        username,
        email,
        password
      });
      
      return {
        success: true,
        message: 'Registration successful',
        data: response.data
      };
    } catch (error) {
      console.error('Registration failed:', error);
      return {
        success: false,
        message: error.response?.data?.message || 'Registration failed'
      };
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('userData');
    delete api.defaults.headers.common['Authorization'];
    setUser(null);
  };

  const value = { 
    user,
    loading,
    requestOTP,
    verifyOTP,
    register,
    logout,
    checkAuth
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