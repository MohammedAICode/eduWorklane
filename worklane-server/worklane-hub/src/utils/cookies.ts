import type { CookieOptions, Response } from 'express';
import { env, isDev } from '../config/env.js';
import { COOKIE_NAMES, REFRESH_COOKIE_PATH } from './constants/auth.js';

const base: CookieOptions = { httpOnly: true, sameSite: 'lax', secure: !isDev };

const accessOptions: CookieOptions = {
  ...base,
  path: '/',
  maxAge: env.ACCESS_TOKEN_TTL_MINUTES * 60 * 1000,
};

const refreshOptions: CookieOptions = {
  ...base,
  path: REFRESH_COOKIE_PATH,
  maxAge: env.REFRESH_TOKEN_TTL_HOURS * 60 * 60 * 1000,
};

export const setAuthCookies = (res: Response, accessToken: string, refreshToken: string): void => {
  res.cookie(COOKIE_NAMES.ACCESS, accessToken, accessOptions);
  res.cookie(COOKIE_NAMES.REFRESH, refreshToken, refreshOptions);
};

export const clearAuthCookies = (res: Response): void => {
  res.clearCookie(COOKIE_NAMES.ACCESS, { ...base, path: '/' });
  res.clearCookie(COOKIE_NAMES.REFRESH, { ...base, path: REFRESH_COOKIE_PATH });
};
