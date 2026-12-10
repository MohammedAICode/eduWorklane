import type { RequestHandler } from 'express';
import {
  forgetPasswordSchema,
  loginSchema,
  updatePasswordSchema,
} from '../../schemas/auth.schema.js';
import { COOKIE_NAMES } from '../../utils/constants/auth.js';
import { MESSAGES } from '../../utils/constants/messages.js';
import { clearAuthCookies, setAuthCookies } from '../../utils/cookies.js';
import { sendSuccess } from '../../utils/response.js';
import * as authService from './auth.service.js';
import * as passwordService from './password.service.js';

export const login: RequestHandler = async (req, res) => {
  const tokens = await authService.login(loginSchema.parse(req.body));
  setAuthCookies(res, tokens.accessToken, tokens.refreshToken);
  sendSuccess(res, { mustChangePassword: tokens.mustChangePassword }, MESSAGES.LOGIN_SUCCESS);
};

export const refresh: RequestHandler = async (req, res) => {
  try {
    const tokens = await authService.refreshSession(req.cookies?.[COOKIE_NAMES.REFRESH]);
    setAuthCookies(res, tokens.accessToken, tokens.refreshToken);
    sendSuccess(res, { mustChangePassword: tokens.mustChangePassword }, MESSAGES.TOKEN_REFRESHED);
  } catch (err) {
    clearAuthCookies(res);
    throw err;
  }
};

export const logout: RequestHandler = async (req, res) => {
  await authService.logout(req.cookies?.[COOKIE_NAMES.REFRESH]);
  clearAuthCookies(res);
  sendSuccess(res, {}, MESSAGES.LOGOUT_SUCCESS);
};

export const forgetPassword: RequestHandler = async (req, res) => {
  await passwordService.requestPasswordReset(forgetPasswordSchema.parse(req.body));
  sendSuccess(res, {}, MESSAGES.REQUEST_SUBMITTED);
};

export const updatePassword: RequestHandler = async (req, res) => {
  await passwordService.updatePassword(req.auth!, updatePasswordSchema.parse(req.body));
  sendSuccess(res, {}, MESSAGES.PASSWORD_UPDATED);
};

export const me: RequestHandler = async (req, res) => {
  sendSuccess(res, await authService.getProfile(req.auth!.userId), MESSAGES.PROFILE_FETCHED);
};
