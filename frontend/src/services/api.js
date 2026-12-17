import axios from 'axios';

const BASE_URL = import.meta.env.VITE_API_URL || '/api';
const TOKEN_KEY = 'qrify_auth_token';

export const setAuthToken = (token) => {
  try {
    if (token) {
      sessionStorage.setItem(TOKEN_KEY, token);
    } else {
      sessionStorage.removeItem(TOKEN_KEY);
    }
  } catch {
    // Ignore storage errors in restricted contexts
  }
};

export const getAuthToken = () => {
  try {
    return sessionStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
};

const api = axios.create({
  baseURL: BASE_URL,
  withCredentials: true,
  headers: { 'Content-Type': 'application/json' },
});

// Attach Bearer token fallback alongside httpOnly cookie (needed for cross-site Vercel -> Render deploys)
api.interceptors.request.use((config) => {
  const token = getAuthToken();
  if (token && !config.headers.Authorization) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Global response error handler – preserves backend message & validation errors
api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      setAuthToken(null);
    }
    const message =
      err.response?.data?.message ||
      err.message ||
      'An unexpected error occurred';
    const error = new Error(message);
    error.errors = err.response?.data?.errors || [];
    error.status = err.response?.status;
    return Promise.reject(error);
  }
);

export default api;
