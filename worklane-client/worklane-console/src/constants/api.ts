export const API_BASE_URL: string = import.meta.env.VITE_API_BASE_URL;

export const API_PATHS = {
  LOGIN: '/auth/login',
  REFRESH: '/auth/refresh',
  LOGOUT: '/auth/logout',
  FORGET_PASSWORD: '/auth/forget-password',
  UPDATE_PASSWORD: '/auth/update-password',
  ME: '/auth/me',
  TENANTS: '/tenants',
  OWNERS: '/platform-users',
} as const;

export const UNGUARDED_PATHS: string[] = [
  API_PATHS.LOGIN,
  API_PATHS.REFRESH,
  API_PATHS.LOGOUT,
  API_PATHS.FORGET_PASSWORD,
];
