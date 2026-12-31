import axios from 'axios';
import { API_TOKEN_STORAGE_KEY, getApiBaseUrl } from '../../config/dataMode.js';

export function getStoredToken() {
  try {
    return window.localStorage.getItem(API_TOKEN_STORAGE_KEY) || null;
  } catch {
    return null;
  }
}

export function setStoredToken(token) {
  try {
    if (token) {
      window.localStorage.setItem(API_TOKEN_STORAGE_KEY, token);
    } else {
      window.localStorage.removeItem(API_TOKEN_STORAGE_KEY);
    }
  } catch {
    // ignore storage errors
  }
}

export function extractApiError(error, fallback = 'Request failed. Please try again.') {
  if (!error) return fallback;
  if (error.code === 'ERR_NETWORK' || error.message === 'Network Error' || !error.response) {
    return `Unable to reach the Shopora backend API at ${getApiBaseUrl()}. Check that the Spring Boot server is running.`;
  }
  const data = error.response?.data;
  if (typeof data?.message === 'string' && data.message.trim()) {
    if (data.validationErrors && typeof data.validationErrors === 'object') {
      const details = Object.values(data.validationErrors).filter(Boolean).join(' ');
      return details ? `${data.message}: ${details}` : data.message;
    }
    return data.message;
  }
  if (error.response?.status === 401) {
    return 'Authentication required or session expired. Please sign in again.';
  }
  if (error.response?.status === 403) {
    return 'Access denied. You do not have permission to perform this action.';
  }
  if (error.response?.status === 429) {
    return 'Too many requests. Please wait a minute and try again.';
  }
  return error.message || fallback;
}

export function isNetworkError(error) {
  return Boolean(
    error &&
      (error.code === 'ERR_NETWORK' ||
        error.code === 'ECONNABORTED' ||
        error.message === 'Network Error' ||
        !error.response)
  );
}

let unauthorizedHandler = null;
export function onUnauthorized(handler) {
  unauthorizedHandler = handler;
}

export const apiClient = axios.create({
  baseURL: getApiBaseUrl(),
  timeout: 12000,
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  },
});

apiClient.interceptors.request.use((reqConfig) => {
  reqConfig.baseURL = getApiBaseUrl();
  const token = getStoredToken();
  if (token) {
    reqConfig.headers.Authorization = `Bearer ${token}`;
  }
  return reqConfig;
});

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error?.response?.status === 401 && unauthorizedHandler) {
      const url = String(error.config?.url || '');
      if (!url.includes('/auth/login') && !url.includes('/auth/register')) {
        unauthorizedHandler();
      }
    }
    return Promise.reject(error);
  }
);

export function unwrapData(response) {
  const body = response?.data;
  if (body && typeof body === 'object' && 'data' in body && 'success' in body) {
    return body.data;
  }
  return body;
}

export default apiClient;
