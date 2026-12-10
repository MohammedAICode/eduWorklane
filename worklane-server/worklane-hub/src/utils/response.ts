import type { Response } from 'express';
import { HTTP_STATUS, type HttpStatus } from './constants/http-status.js';
import { MESSAGES, type Message } from './constants/messages.js';

export interface ApiResponse<T = Record<string, unknown>> {
  error: boolean;
  data: T;
  message: Message;
}

export const sendSuccess = <T = Record<string, unknown>>(
  res: Response,
  data: T = {} as T,
  message: Message = MESSAGES.SUCCESS,
  status: HttpStatus = HTTP_STATUS.OK,
): Response<ApiResponse<T>> => res.status(status).json({ error: false, data, message });

export const sendError = <T = Record<string, unknown>>(
  res: Response,
  status: HttpStatus,
  message: Message,
  data: T = {} as T,
): Response<ApiResponse<T>> => res.status(status).json({ error: true, data, message });
