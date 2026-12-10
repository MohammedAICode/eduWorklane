import type { ErrorRequestHandler, RequestHandler } from 'express';
import { ZodError } from 'zod';
import { AppError } from '../utils/app-error.js';
import { HTTP_STATUS } from '../utils/constants/http-status.js';
import { MESSAGES } from '../utils/constants/messages.js';
import { logger } from '../utils/logger.js';
import { sendError } from '../utils/response.js';

export const notFoundHandler: RequestHandler = (_req, res) => {
  sendError(res, HTTP_STATUS.NOT_FOUND, MESSAGES.ROUTE_NOT_FOUND);
};

export const errorHandler: ErrorRequestHandler = (err, _req, res, _next) => {
  if (err instanceof AppError) {
    sendError(res, err.status, err.appMessage, err.data);
    return;
  }
  if (err instanceof ZodError) {
    sendError(res, HTTP_STATUS.BAD_REQUEST, MESSAGES.VALIDATION_FAILED, { issues: err.issues });
    return;
  }
  if (err instanceof SyntaxError && 'body' in err) {
    sendError(res, HTTP_STATUS.BAD_REQUEST, MESSAGES.INVALID_JSON);
    return;
  }
  logger.error(err);
  sendError(res, HTTP_STATUS.INTERNAL_SERVER_ERROR, MESSAGES.INTERNAL_SERVER_ERROR);
};
