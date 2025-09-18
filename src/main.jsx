import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import axios from 'axios'

// Base URL for API requests 
axios.defaults.baseURL = import.meta.env.VITE_API_URL;

// For simple token auth without cookies, set this to false
axios.defaults.withCredentials = false; 

// Configure axios defaults
axios.defaults.headers.common['Content-Type'] = 'application/json';
axios.defaults.headers.common['Accept'] = 'application/json';

// Add an interceptor to handle CORS-related errors
axios.interceptors.response.use(
  response => response,
  error => {
    if (error.message === 'Network Error' || error.response?.status === 0) {
      console.error('CORS error or network issue:', error);
      // You can handle this specific error differently if needed
    }
    return Promise.reject(error);
  }
);

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
