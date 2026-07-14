import axios, { type InternalAxiosRequestConfig } from 'axios';
import { captureClientException } from '@/lib/sentry';

// Extend Axios config to support custom `_skipAuthRetry` / `_retry` flags
declare module 'axios' {
  interface AxiosRequestConfig {
    _skipAuthRetry?: boolean;
    _retry?: boolean;
  }
}

interface DecodedToken {
  exp?: number;
  [key: string]: unknown;
}

const captureApiError = (error: unknown, source: string): void => {
  if (!axios.isAxiosError(error)) return;

  captureClientException(error, {
    tags: {
      layer: 'api',
      source,
    },
    extra: {
      url: error.config?.url,
      method: error.config?.method,
      status: error.response?.status,
    },
  });
};

const api = axios.create({
  baseURL: import.meta.env.DEV ? '/v1' : import.meta.env.VITE_API_URL,
  withCredentials: true
});

// ========== REFRESH TOKEN STATE MANAGEMENT ==========
let isRefreshing = false;
let refreshSubscribers: Array<(token: string | null) => void> = [];
let refreshTimer: ReturnType<typeof setTimeout> | null = null;
/** Persistent listeners (e.g. SSE) notified on every access-token change */
let accessTokenListeners: Array<(token: string | null) => void> = [];

const notifyAccessTokenListeners = (token: string | null): void => {
  for (const listener of accessTokenListeners) {
    try {
      listener(token);
    } catch (error) {
      console.error('[Auth] access token listener error:', error);
    }
  }
};

/**
 * Subscribe to access-token updates (login refresh, proactive refresh, logout).
 * Returns an unsubscribe function.
 */
export const subscribeAccessTokenChange = (
  callback: (token: string | null) => void
): (() => void) => {
  accessTokenListeners.push(callback);
  return () => {
    accessTokenListeners = accessTokenListeners.filter((cb) => cb !== callback);
  };
};

// Decode JWT to get expiry time
const decodeToken = (token: string): DecodedToken | null => {
  try {
    const base64Url = token.split('.')[1];
    const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
    const jsonPayload = decodeURIComponent(
      atob(base64)
        .split('')
        .map(c => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
        .join('')
    );
    return JSON.parse(jsonPayload);
  } catch (error) {
    console.error('[Auth] Failed to decode token:', error);
    return null;
  }
};

// Schedule proactive token refresh before expiry
const scheduleTokenRefresh = (token: string): void => {
  if (!token) {
    console.warn('[Auth] Cannot schedule refresh - no token provided');
    return;
  }

  if (refreshTimer) {
    clearTimeout(refreshTimer);
    refreshTimer = null;
  }

  const decoded = decodeToken(token);
  if (!decoded || !decoded.exp) {
    console.warn('[Auth] Cannot schedule refresh - invalid token');
    return;
  }

  const now = Math.floor(Date.now() / 1000);
  const expiresIn = decoded.exp - now;
  
  // Refresh 30 seconds before expiry (or immediately if already expired)
  const refreshIn = Math.max(0, (expiresIn - 30) * 1000);

  console.log(`[Auth] Token expires in ${expiresIn}s, will refresh in ${refreshIn / 1000}s`);

  refreshTimer = setTimeout(async () => {
    console.log('[Auth] Proactive token refresh triggered');
    await performTokenRefresh();
  }, refreshIn);
};

// Perform token refresh
const performTokenRefresh = async (): Promise<string | undefined> => {
  if (isRefreshing) {
    console.log('[Auth] Refresh already in progress, skipping...');
    return;
  }

  isRefreshing = true;

  try {
    console.log('[Auth] Refreshing token...');
    // FIX: Use api instance (not raw axios) to ensure proxy is used
    const response = await api.post(
      '/auth/refresh',
      {},
      { 
        withCredentials: true,
        _skipAuthRetry: true // Prevent interceptor from retrying this request
      }
    );

    const { accessToken } = response.data;
    if (!accessToken) {
      throw new Error('No access token in refresh response');
    }

    console.log('[Auth] ✅ Token refresh successful');

    localStorage.setItem('token', accessToken);

    // Update axios headers globally
    api.defaults.headers.common['Authorization'] = `Bearer ${accessToken}`;

    scheduleTokenRefresh(accessToken);

    onTokenRefreshed(accessToken);
    notifyAccessTokenListeners(accessToken);

    return accessToken;

  } catch (error: unknown) {
    const axiosErr = axios.isAxiosError(error) ? error : null;
    console.error('[Auth] ❌ Token refresh failed:', axiosErr?.response?.data || (error instanceof Error ? error.message : error));
    captureApiError(error, 'auth_refresh');

    onTokenRefreshed(null);
    notifyAccessTokenListeners(null);

    forceLogout();

    throw error;
  } finally {
    isRefreshing = false;
  }
};

// Subscribe failed requests to wait for token refresh
 
const subscribeTokenRefresh = (callback: (token: string | null) => void): void => {
  refreshSubscribers.push(callback);
};

const onTokenRefreshed = (token: string | null): void => {
  refreshSubscribers.forEach((callback) => callback(token));
  refreshSubscribers = [];
};

// Force logout and redirect to login
const forceLogout = (): void => {
  console.warn('[Auth] Session expired - forcing logout');
  
  // Clear refresh timer
  if (refreshTimer) {
    clearTimeout(refreshTimer);
    refreshTimer = null;
  }
  
  localStorage.removeItem('token');
  localStorage.removeItem('userData');
  
  // Clear axios headers
  delete api.defaults.headers.common['Authorization'];
  
  isRefreshing = false;
  refreshSubscribers = [];
  notifyAccessTokenListeners(null);
  
  api.post('/auth/logout', {}, { 
    withCredentials: true,
    _skipAuthRetry: true
  }).catch(() => {}).finally(() => {
    window.location.href = '/login';
  });
};

// ========== REQUEST INTERCEPTOR ==========
api.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error: unknown) => Promise.reject(error)
);

// ========== RESPONSE INTERCEPTOR ==========
api.interceptors.response.use(
  (response) => response,
  async (error: unknown) => {
    if (!axios.isAxiosError(error) || !error.config) {
      return Promise.reject(error);
    }

    const originalRequest = error.config;

    if (originalRequest._skipAuthRetry) {
      return Promise.reject(error);
    }

    if (originalRequest.url?.includes('/auth/login') || 
        originalRequest.url?.includes('/auth/refresh') ||
        originalRequest.url?.includes('/auth/logout')) {
      return Promise.reject(error);
    }

    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;

      if (isRefreshing) {
        // Queue this request to retry after refresh completes
        return new Promise((resolve, reject) => {
          subscribeTokenRefresh((token) => {
            if (token) {
              originalRequest.headers.Authorization = `Bearer ${token}`;
              resolve(api(originalRequest));
            } else {
              reject(error);
            }
          });
        });
      }

      try {
        const newToken = await performTokenRefresh();
        
        // Update current request header
        originalRequest.headers.Authorization = `Bearer ${newToken}`;

        // Retry original request
        return api(originalRequest);

      } catch (refreshError) {
        captureApiError(refreshError, 'auth_retry');
        return Promise.reject(refreshError);
      }
    }

    captureApiError(error, 'response_interceptor');
    return Promise.reject(error);
  }
);

export const initializeTokenRefresh = (token: string): void => {
  scheduleTokenRefresh(token);
};

export default api;