import Constants from 'expo-constants';
import { Platform } from 'react-native';

const DEFAULT_API_PORT = '1001';

const normalizeBaseUrl = (value?: string) => {
  const trimmed = value?.trim();
  if (!trimmed) return undefined;
  return trimmed.replace(/\/+$/, '');
};

const getLanHostFromExpo = () => {
  const hostUri = Constants.expoConfig?.hostUri;
  if (!hostUri) return undefined;
  return hostUri.split(':')[0];
};

const getPlatformFallbackHost = () => {
  if (Platform.OS === 'android') return '10.0.2.2';
  return 'localhost';
};

const getWebLocalApiBaseUrl = () => {
  if (Platform.OS !== 'web') return undefined;
  if (typeof window === 'undefined') return undefined;

  const { hostname } = window.location;
  if (hostname === 'localhost' || hostname === '127.0.0.1') {
    return `http://${hostname}:${DEFAULT_API_PORT}`;
  }

  return undefined;
};

const buildFallbackBaseUrl = () => {
  const host = getLanHostFromExpo() ?? getPlatformFallbackHost();
  return `http://${host}:${DEFAULT_API_PORT}`;
};

export const API_BASE_URL =
  getWebLocalApiBaseUrl() ??
  normalizeBaseUrl(process.env.EXPO_PUBLIC_API_BASE_URL) ?? buildFallbackBaseUrl();

export const API_ENDPOINTS = {
  authLogin: `${API_BASE_URL}/api/auth/login`,
  visitors: `${API_BASE_URL}/api/visitors`,
};

export const getNetworkErrorMessage = (error: unknown, action: string) => {
  const rawMessage = error instanceof Error ? error.message : '';
  if (/failed to fetch|network request failed|timed out|err_connection/i.test(rawMessage)) {
    return `${action} failed: cannot reach ${API_BASE_URL}. Set EXPO_PUBLIC_API_BASE_URL to your backend URL.`;
  }
  return rawMessage || `${action} failed`;
};
