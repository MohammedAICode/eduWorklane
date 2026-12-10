import type { RequestHandler } from 'express';
import { PlatformRole } from '../generated/prisma/enums.js';
import { AppError } from '../utils/app-error.js';
import type { Permission } from '../utils/constants/permissions.js';
import { HTTP_STATUS } from '../utils/constants/http-status.js';
import { MESSAGES } from '../utils/constants/messages.js';

export const requirePermission =
  (permission: Permission): RequestHandler =>
  (req, _res, next) => {
    const auth = req.auth;
    const allowed = auth?.role === PlatformRole.SUPER || auth?.permissions.includes(permission);
    if (!allowed) throw new AppError(HTTP_STATUS.FORBIDDEN, MESSAGES.FORBIDDEN);
    next();
  };
