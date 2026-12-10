import type { Request, Response } from 'express';
import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('../../src/modules/auth/auth.service.js', () => ({ validateSession: vi.fn() }));

import { authenticate } from '../../src/middleware/auth.middleware.js';
import { validateSession } from '../../src/modules/auth/auth.service.js';
import { AppError } from '../../src/utils/app-error.js';
import { signAccessToken } from '../../src/utils/token.js';

const payload = {
  userId: 'u1',
  sessionId: 's1',
  deviceId: 'd1',
  role: 'SUPER',
  permissions: [],
  tokenVersion: 0,
};

const run = (cookies?: Record<string, string>) => {
  const req = { cookies } as unknown as Request;
  const next = vi.fn();
  return { req, next, done: authenticate(req, {} as Response, next) };
};

describe('authenticate', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('rejects a request without the access cookie', async () => {
    const { done, next } = run({});
    await expect(done).rejects.toMatchObject({ status: 401, appMessage: 'Unauthorized' });
    expect(next).not.toHaveBeenCalled();
  });

  it('rejects an invalid token', async () => {
    const { done } = run({ wl_access: 'not-a-jwt' });
    await expect(done).rejects.toBeInstanceOf(AppError);
    expect(validateSession).not.toHaveBeenCalled();
  });

  it('rejects when the session check fails', async () => {
    vi.mocked(validateSession).mockRejectedValue(
      new AppError(401, 'Session is invalid or expired'),
    );
    const { done, next } = run({ wl_access: await signAccessToken(payload) });
    await expect(done).rejects.toMatchObject({ status: 401 });
    expect(next).not.toHaveBeenCalled();
  });

  it('attaches the payload to the request and continues for a valid session', async () => {
    vi.mocked(validateSession).mockResolvedValue();
    const { req, done, next } = run({ wl_access: await signAccessToken(payload) });
    await done;
    expect(req.auth).toEqual(payload);
    expect(next).toHaveBeenCalledOnce();
  });
});
