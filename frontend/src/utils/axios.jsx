import axios from 'axios';

// Create axios instance with optimized configuration
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5001/api',
  withCredentials: true, // Include cookies in requests
  timeout: 30000, // 30 second timeout
  headers: {
    'Content-Type': 'application/json',
  },
  // Enable HTTP/2 and connection reuse
  httpAgent: false,
  httpsAgent: false,
});

// Simple in-memory cache for GET requests
const cache = new Map();
const CACHE_TTL = 5 * 60 * 1000; // 5 minutes

// Simple cached GET request wrapper
const cachedGet = (url, config = {}) => {
  const cacheKey = `${url}_${JSON.stringify(config)}`;
  const cached = cache.get(cacheKey);
  
  if (cached && Date.now() - cached.timestamp < CACHE_TTL) {
    return Promise.resolve(cached.data);
  }
  
  return api.get(url, config).then(response => {
    cache.set(cacheKey, { data: response, timestamp: Date.now() });
    return response;
  });
};

// Request interceptor for performance tracking and JWT token handling
api.interceptors.request.use(
  (config) => {
    // Add request start time for performance tracking
    config.metadata = { startTime: Date.now() };
    
    // Add request ID for debugging
    config.metadata.requestId = Math.random().toString(36).substr(2, 9);
    
    // Add JWT token from localStorage if available
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    
    // Log request in development
    if (import.meta.env.DEV) {
      console.log(`🚀 API Request [${config.metadata.requestId}]:`, {
        method: config.method?.toUpperCase(),
        url: config.url,
        fullURL: config.baseURL + config.url,
        hasToken: !!token,
        data: config.data
      });
    }
    
    return config;
  },
  (error) => {
    console.error('Request interceptor error:', error);
    return Promise.reject(error);
  }
);

// Response interceptor for performance tracking and error handling
api.interceptors.response.use(
  (response) => {
    const { config } = response;
    const endTime = Date.now();
    const duration = endTime - config.metadata.startTime;
    
    // Log API performance
    if (import.meta.env.DEV && duration > 1000) {
      console.log(`🐌 Slow API call: ${config.url} took ${duration}ms`);
    }
    
    // Log response in development
    if (import.meta.env.DEV) {
      console.log(` API Response [${config.metadata.requestId}]:`, {
        status: response.status,
        duration: `${duration}ms`,
        url: config.url
      });
    }
    
    // Warn about slow requests
    if (duration > 3000) {
      console.warn(`Slow API request detected: ${config.url} took ${duration}ms`);
    }
    
    return response;
  },
  (error) => {
    const { config } = error;
    const endTime = Date.now();
    const duration = config?.metadata ? endTime - config.metadata.startTime : 0;
    
    // Log failed API call
    if (import.meta.env.DEV && config?.metadata) {
      console.error(`❌ Failed API call: ${config.url} took ${duration}ms`);
    }
    
    // Enhanced error logging
    const errorInfo = {
      requestId: config?.metadata?.requestId,
      url: config?.url,
      method: config?.method?.toUpperCase(),
      status: error.response?.status,
      duration: `${duration}ms`,
      message: error.message
    };
    
    // Only log errors that aren't expected authentication failures
    const isAuthCheck = config?.url?.includes('/auth/me');
    const isAuthError = error.response?.status === 401 || error.response?.status === 403;
    
    if (!(isAuthCheck && isAuthError)) {
      console.error(` API Error [${errorInfo.requestId}]:`, errorInfo);
    }
    
    // Handle specific error cases
    if (error.response) {
      // Server responded with error status
      const { status } = error.response;
      
      switch (status) {
        case 401:
          // Unauthorized - handle silently for auth checks
          if (config?.url?.includes('/auth/me')) {
            // Silent handling for session checks - this is expected
          } else {
            console.warn('Unauthorized request');
            // Clear token on 401 but don't redirect - let React Router handle it
            localStorage.removeItem('token');
            // The Redux state will update and ProtectedRoute will redirect naturally
          }
          break;
          
        case 403:
          // Forbidden - handle gracefully for auth checks
          if (config?.url?.includes('/auth/me')) {
            console.log('Session check returned 403 - user not logged in');
          } else {
            console.warn('Forbidden request:', config?.url);
          }
          break;
          
        case 404:
          // Not found
          console.warn('Resource not found:', config?.url);
          break;
          
        case 429:
          // Rate limited
          console.warn('Rate limited, please slow down');
          break;
          
        case 500:
        case 502:
        case 503:
        case 504:
          // Server errors
          console.error('Server error:', status);
          break;
          
        default:
          console.error('Unhandled HTTP error:', status);
      }
      
      // Enhance error object with additional info
      error.requestInfo = errorInfo;
      error.isNetworkError = false;
      
    } else if (error.request) {
      // Network error - backend might not be ready
      console.error('Network error - no response received');
      console.error(`❌ Login error: {"url":"${config?.url}","baseURL":"${config?.baseURL}"}`);
      error.isNetworkError = true;
      error.requestInfo = errorInfo;
      
      // Don't redirect on network errors - backend might still be starting
      if (config?.url?.includes('/auth/login')) {
        console.log('Login failed due to network error - backend may still be starting');
      }
      
    } else {
      // Request setup error
      console.error('Request setup error:', error.message);
      error.requestInfo = errorInfo;
    }
    
    return Promise.reject(error);
  }
);

// Enhanced API methods with caching and performance optimization
api.getCached = cachedGet;

// Batch request utility
api.batch = (requests) => {
  return Promise.allSettled(requests.map(req => {
    if (typeof req === 'function') {
      return req();
    }
    return req;
  }));
};

// Retry utility for failed requests
api.retry = async (requestFn, maxRetries = 3, delay = 1000) => {
  let lastError;
  
  for (let i = 0; i <= maxRetries; i++) {
    try {
      return await requestFn();
    } catch (error) {
      lastError = error;
      
      // Don't retry on client errors (4xx)
      if (error.response?.status >= 400 && error.response?.status < 500) {
        throw error;
      }
      
      if (i < maxRetries) {
        await new Promise(resolve => setTimeout(resolve, delay * (i + 1)));
      }
    }
  }
  
  throw lastError;
};

// Clear cache utility
api.clearCache = () => {
  cache.clear();
};

export default api;
