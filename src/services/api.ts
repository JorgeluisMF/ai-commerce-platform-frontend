import axios, {
  type AxiosError,
  type InternalAxiosRequestConfig,
} from 'axios';

import {
  getRefreshTokenFromStorage,
  REFRESH_STORAGE_KEY,
  useSessionStore,
} from '@/store/sessionStore';
import type { TokenResponse } from '@/shared/types/api';

const baseURL = import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:8000/api/v1';

/** Axios sin interceptores — refresh y login. */
export const bareApi = axios.create({
  baseURL,
  headers: { 'Content-Type': 'application/json' },
});

export const api = axios.create({
  baseURL,
  headers: { 'Content-Type': 'application/json' },
});

api.interceptors.request.use((config) => {
  const token = useSessionStore.getState().accessToken;
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const original = error.config as InternalAxiosRequestConfig & {
      _retry?: boolean;
    };
    const url = original?.url ?? '';

    if (
      error.response?.status !== 401 ||
      original._retry ||
      url.includes('/auth/login') ||
      url.includes('/auth/register') ||
      url.includes('/auth/refresh')
    ) {
      return Promise.reject(error);
    }

    const refresh = getRefreshTokenFromStorage();
    if (!refresh) {
      useSessionStore.getState().clearAuth();
      if (!window.location.pathname.startsWith('/login')) {
        window.location.assign(`/login?next=${encodeURIComponent(window.location.pathname)}`);
      }
      return Promise.reject(error);
    }

    original._retry = true;

    try {
      const { data } = await bareApi.post<TokenResponse>('/auth/refresh', {
        refresh_token: refresh,
      });
      useSessionStore.getState().setAuth({
        access_token: data.access_token,
        refresh_token: data.refresh_token ?? refresh,
      });
      original.headers.Authorization = `Bearer ${data.access_token}`;
      return api(original);
    } catch {
      sessionStorage.removeItem(REFRESH_STORAGE_KEY);
      useSessionStore.getState().clearAuth();
      if (!window.location.pathname.startsWith('/login')) {
        window.location.assign(`/login?next=${encodeURIComponent(window.location.pathname)}`);
      }
      return Promise.reject(error);
    }
  },
);
