import { createContext, useState, useEffect, useContext } from 'react';
import api from './../api/axios';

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
        // In a prod app, validate the token with  ackend
        // For now, use stored user data or token info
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

  const login = async (email, password) => {
    try {
      setLoading(true);
      const response = await api.post('/auth/login', { email, password });
      
      const { accessToken, token, user: userData } = response.data;
      const authToken = accessToken || token;
      
      if (!authToken) {
        throw new Error('Authentication token missing from response');
      }

      // Store auth data
      localStorage.setItem('token', authToken);
      localStorage.setItem('userData', JSON.stringify(userData || { email }));
      
      // Set axios defaults
      api.defaults.headers.common['Authorization'] = `Bearer ${authToken}`;
      
      setUser({ ...userData, token: authToken, email });
      return { success: true };
      
    } catch (error) {
      console.error('Login failed:', error);
      return { 
        success: false, 
        message: error.response?.data?.message || 'Login failed' 
      };
    } finally {
      setLoading(false);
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

  const value = { user, loading, login, register, logout, checkAuth };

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