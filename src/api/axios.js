import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
  withCredentials: true // // Enable for refresh token cookies
});

// Request interceptor
api.interceptors.request.use(config => {
  // Get token from localStorage (ensure correct key)
  const token = localStorage.getItem('token');

  console.log(`Request to ${config.url}`, token ? 'Token exists' : 'No token found');
  // Only add Authorization header if token exists
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Response interceptor
api.interceptors.response.use(
  response => response,
  async error => {
    const originalRequest = error.config;
  
    // Handle 401 Unauthorized (token expired/missing)
    if (error.response?.status === 401 && !originalRequest._retry) {
    originalRequest._retry = true;
    
    try {
      // Refresh token is automatically sent via cookie
      const response = await api.post('/auth/refresh');
      const { accessToken } = response.data;
      
      // Store new token and update header
      localStorage.setItem('token', accessToken);
      api.defaults.headers.common['Authorization'] = `Bearer ${accessToken}`;
      
      // Retry original request
      return api(originalRequest);
    } catch (refreshError) {
      // Full logout on refresh failure
      console.error('Token refresh failed:', refreshError);
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location = '/login';
      return Promise.reject(refreshError);
    }
  }

  // Handle 403 Forbidden (insufficient permissions)
  if (error.response?.status === 403) {
    console.error('Forbidden:', error.config.url);
    // Add your custom forbidden handling here
  }
  
  return Promise.reject(error);
});

export default api;