import type { RequestHandler } from 'express';
import { validateSession } from '../modules/auth/auth.service.js';
import { AppError } from '../utils/app-error.js';
import { COOKIE_NAMES } from '../utils/constants/auth.js';
import { HTTP_STATUS } from '../utils/constants/http-status.js';
import { MESSAGES } from '../utils/constants/messages.js';
import { verifyAccessToken } from '../utils/token.js';

const unauthorized = () => new AppError(HTTP_STATUS.UNAUTHORIZED, MESSAGES.UNAUTHORIZED);

export const authenticate: RequestHandler = async (req, _res, next) => {
  const token = req.cookies?.[COOKIE_NAMES.ACCESS];
  if (!token) throw unauthorized();
  const payload = await verifyAccessToken(token).catch(() => {
    throw unauthorized();
  });
  await validateSession(payload);
  req.auth = payload;
  next();
};
