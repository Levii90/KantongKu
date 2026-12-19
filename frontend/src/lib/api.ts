import axios, { AxiosError } from 'axios';

export const TOKEN_STORAGE_KEY = 'kantongku_token';
export const AUTH_UNAUTHORIZED_EVENT = 'kantongku:unauthorized';

export interface ApiErrorPayload {
  status?: string;
  message?: string;
  errors?: Record<string, string[]>;
}

const PRODUCTION_FALLBACK_URL = 'https://kantongku-production-dea5180d.up.railway.app/api/v1';
const LOCAL_FALLBACK_URL = 'http://localhost:8000/api/v1';

export function resolveApiBaseUrl(rawUrl?: string): string {
  const trimmed = rawUrl?.trim().replace(/\/+$/, '');
  if (!trimmed) {
    return import.meta.env.PROD ? PRODUCTION_FALLBACK_URL : LOCAL_FALLBACK_URL;
  }
  return trimmed.endsWith('/api/v1') ? trimmed : `${trimmed}/api/v1`;
}

export const api = axios.create({
  baseURL: resolveApiBaseUrl(import.meta.env.VITE_API_BASE_URL),
  timeout: 60000,
  headers: {
    Accept: 'application/json',
    'Content-Type': 'application/json',
  },
  withCredentials: false,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_STORAGE_KEY);
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error: AxiosError<ApiErrorPayload>) => {
    if (error.response?.status === 401) {
      localStorage.removeItem(TOKEN_STORAGE_KEY);
      window.dispatchEvent(new CustomEvent(AUTH_UNAUTHORIZED_EVENT));
    }
    return Promise.reject(error);
  },
);

export function getApiErrorMessage(
  error: unknown,
  fallback = 'Terjadi kesalahan. Silakan coba lagi.',
): string {
  if (axios.isAxiosError<ApiErrorPayload>(error)) {
    if (error.code === 'ECONNABORTED' || error.message.toLowerCase().includes('timeout')) {
      return 'Server sedang memulai ulang (cold start) atau koneksi lambat. Silakan coba beberapa saat lagi.';
    }
    if (!error.response) {
      return 'Tidak dapat terhubung ke server. Periksa koneksi internet Anda dan coba lagi.';
    }

    const data = error.response.data;
    if (data?.errors) {
      const firstFieldErrors = Object.values(data.errors)[0];
      if (firstFieldErrors && firstFieldErrors.length > 0) {
        return firstFieldErrors[0];
      }
    }
    if (data?.message) {
      return data.message;
    }
  }
  return fallback;
}
