import { describe, expect, it } from 'vitest';
import { AppError } from '../../src/utils/app-error.js';
import { HTTP_STATUS } from '../../src/utils/constants/http-status.js';
import { MESSAGES } from '../../src/utils/constants/messages.js';

describe('AppError', () => {
  it('carries status, message and data', () => {
    const err = new AppError(HTTP_STATUS.UNAUTHORIZED, MESSAGES.UNAUTHORIZED);
    expect(err).toBeInstanceOf(Error);
    expect(err.status).toBe(401);
    expect(err.appMessage).toBe('Unauthorized');
    expect(err.data).toEqual({});
  });
});
