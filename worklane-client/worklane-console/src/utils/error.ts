import { isAxiosError } from 'axios';
import { MESSAGES } from '../constants/messages';

export const getErrorMessage = (error: unknown): string => {
  if (!isAxiosError(error)) return MESSAGES.GENERIC_ERROR;
  if (!error.response) return MESSAGES.NETWORK_ERROR;
  const message = (error.response.data as { message?: unknown } | undefined)?.message;
  return typeof message === 'string' && message ? message : MESSAGES.GENERIC_ERROR;
};
