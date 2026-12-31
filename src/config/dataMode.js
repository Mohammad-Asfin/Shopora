/**
 * Shopora Data Source Configuration
 * Supports permanent dual-mode switching between:
 *  - 'mock': Standalone frontend mock data + localStorage (works with zero backend)
 *  - 'api' : Spring Boot + MySQL REST API backend
 *
 * Resolution order:
 *  1. Optional localStorage override (`shopora_data_source_override`)
 *  2. Build/env variable `VITE_DATA_SOURCE`
 *  3. Default: 'mock'
 */
export const DATA_SOURCE_OVERRIDE_KEY = 'shopora_data_source_override';
export const API_TOKEN_STORAGE_KEY = 'shopora_api_token';
export const API_USER_STORAGE_KEY = 'shopora_api_user';

function readEnvDataSource() {
  const raw =
    typeof import.meta !== 'undefined' && import.meta.env
      ? String(import.meta.env.VITE_DATA_SOURCE || '').trim().toLowerCase()
      : '';
  return raw === 'api' ? 'api' : 'mock';
}

function readStoredOverride() {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return null;
    const raw = window.localStorage.getItem(DATA_SOURCE_OVERRIDE_KEY);
    if (!raw) return null;
    const clean = raw.trim().toLowerCase();
    return clean === 'api' || clean === 'mock' ? clean : null;
  } catch {
    return null;
  }
}

export function getActiveDataSource() {
  return readStoredOverride() || readEnvDataSource();
}

export function getApiBaseUrl() {
  const raw =
    typeof import.meta !== 'undefined' && import.meta.env
      ? String(import.meta.env.VITE_API_BASE_URL || '').trim()
      : '';
  const cleaned = (raw || 'http://localhost:8080/api').replace(/\/+$/, '');
  return cleaned;
}

export function setDataSourceOverride(mode) {
  if (mode !== 'mock' && mode !== 'api') return;
  try {
    window.localStorage.setItem(DATA_SOURCE_OVERRIDE_KEY, mode);
  } catch {
    // ignore storage errors
  }
}

export function clearDataSourceOverride() {
  try {
    window.localStorage.removeItem(DATA_SOURCE_OVERRIDE_KEY);
  } catch {
    // ignore storage errors
  }
}

export const DATA_SOURCE = getActiveDataSource();
export const API_BASE_URL = getApiBaseUrl();

export const config = {
  dataSource: DATA_SOURCE,
  isMock: DATA_SOURCE === 'mock',
  isApi: DATA_SOURCE === 'api',
  apiBaseUrl: API_BASE_URL,
};

export default config;
