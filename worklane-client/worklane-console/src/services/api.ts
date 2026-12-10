import axios, { type AxiosError, type InternalAxiosRequestConfig } from 'axios';
import { API_BASE_URL, API_PATHS, UNGUARDED_PATHS } from '../constants/api';

type RetryableConfig = InternalAxiosRequestConfig & { retried?: boolean };

export const api = axios.create({ baseURL: API_BASE_URL, withCredentials: true });

let refreshing: Promise<unknown> | null = null;
let onSessionExpired: () => void = () => {};

export const setSessionExpiredHandler = (handler: () => void): void => {
  onSessionExpired = handler;
};

const refreshOnce = (): Promise<unknown> => {
  refreshing ??= api.post(API_PATHS.REFRESH).finally(() => {
    refreshing = null;
  });
  return refreshing;
};

api.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const config = error.config as RetryableConfig | undefined;
    const skip = !config || config.retried || UNGUARDED_PATHS.includes(config.url ?? '');
    if (error.response?.status !== 401 || skip) throw error;
    config.retried = true;
    try {
      await refreshOnce();
    } catch {
      onSessionExpired();
      throw error;
    }
    return api(config);
  },
);
