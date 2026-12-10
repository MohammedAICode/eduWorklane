import request from 'supertest';
import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('../../../src/modules/auth/auth.service.js', () => ({
  login: vi.fn(),
  refreshSession: vi.fn(),
  logout: vi.fn(),
  validateSession: vi.fn(),
  getProfile: vi.fn(),
}));
vi.mock('../../../src/modules/auth/password.service.js', () => ({
  updatePassword: vi.fn(),
  requestPasswordReset: vi.fn(),
}));

import { app } from '../../../src/app.js';
import * as authService from '../../../src/modules/auth/auth.service.js';
import * as passwordService from '../../../src/modules/auth/password.service.js';
import { AppError } from '../../../src/utils/app-error.js';
import { signAccessToken } from '../../../src/utils/token.js';

const tokens = { accessToken: 'access-jwt', refreshToken: 'refresh-raw', mustChangePassword: true };
const payload = {
  userId: 'u1',
  sessionId: 's1',
  deviceId: 'd1',
  role: 'SUPER',
  permissions: [],
  tokenVersion: 0,
};

const cookiesOf = (res: request.Response): string[] =>
  res.headers['set-cookie'] as unknown as string[];
const authCookie = async () => `wl_access=${await signAccessToken(payload)}`;

describe('auth routes', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('POST /auth/login', () => {
    it('sets both cookies and keeps tokens out of the body', async () => {
      vi.mocked(authService.login).mockResolvedValue(tokens);
      const res = await request(app).post('/auth/login').send({ username: 'owner', password: 'x' });
      expect(res.status).toBe(200);
      expect(res.body).toEqual({
        error: false,
        data: { mustChangePassword: true },
        message: 'Logged in successfully',
      });
      const cookies = cookiesOf(res);
      expect(
        cookies.some((c) => c.startsWith('wl_access=access-jwt') && c.includes('HttpOnly')),
      ).toBe(true);
      expect(
        cookies.some((c) => c.startsWith('wl_refresh=refresh-raw') && c.includes('Path=/auth')),
      ).toBe(true);
      expect(JSON.stringify(res.body)).not.toContain('access-jwt');
    });

    it('returns 400 with issues for a missing password', async () => {
      const res = await request(app).post('/auth/login').send({ username: 'owner' });
      expect(res.status).toBe(400);
      expect(res.body.message).toBe('Validation failed');
      expect(authService.login).not.toHaveBeenCalled();
    });

    it('returns the service error for bad credentials and sets no cookies', async () => {
      vi.mocked(authService.login).mockRejectedValue(
        new AppError(401, 'Invalid username or password'),
      );
      const res = await request(app).post('/auth/login').send({ username: 'o', password: 'x' });
      expect(res.status).toBe(401);
      expect(res.body).toEqual({ error: true, data: {}, message: 'Invalid username or password' });
      expect(res.headers['set-cookie']).toBeUndefined();
    });
  });

  describe('POST /auth/refresh', () => {
    it('passes the refresh cookie to the service and sets new cookies', async () => {
      vi.mocked(authService.refreshSession).mockResolvedValue(tokens);
      const res = await request(app).post('/auth/refresh').set('Cookie', 'wl_refresh=old-raw');
      expect(authService.refreshSession).toHaveBeenCalledWith('old-raw');
      expect(res.status).toBe(200);
      expect(cookiesOf(res).some((c) => c.startsWith('wl_refresh=refresh-raw'))).toBe(true);
    });

    it('clears the cookies and returns 401 when the session is invalid', async () => {
      vi.mocked(authService.refreshSession).mockRejectedValue(
        new AppError(401, 'Session is invalid or expired'),
      );
      const res = await request(app).post('/auth/refresh').set('Cookie', 'wl_refresh=old-raw');
      expect(res.status).toBe(401);
      expect(cookiesOf(res).every((c) => c.includes('Expires=Thu, 01 Jan 1970'))).toBe(true);
    });
  });

  describe('POST /auth/logout', () => {
    it('removes the session and clears the cookies', async () => {
      const res = await request(app).post('/auth/logout').set('Cookie', 'wl_refresh=raw');
      expect(authService.logout).toHaveBeenCalledWith('raw');
      expect(res.status).toBe(200);
      expect(res.body.message).toBe('Logged out successfully');
      expect(cookiesOf(res)).toHaveLength(2);
    });
  });

  describe('POST /auth/forget-password', () => {
    it('always answers with the same message', async () => {
      const res = await request(app).post('/auth/forget-password').send({ username: 'anyone' });
      expect(passwordService.requestPasswordReset).toHaveBeenCalledWith({ username: 'anyone' });
      expect(res.status).toBe(200);
      expect(res.body.message).toBe(
        'If the account exists, your request has been submitted for approval',
      );
    });

    it('validates the body', async () => {
      const res = await request(app).post('/auth/forget-password').send({});
      expect(res.status).toBe(400);
    });
  });

  describe('authenticated routes', () => {
    it.each([
      ['GET', '/auth/me'],
      ['PATCH', '/auth/update-password'],
    ])('%s %s returns 401 without a token', async (method, path) => {
      const res = await request(app)[method.toLowerCase() as 'get' | 'patch'](path);
      expect(res.status).toBe(401);
      expect(res.body).toEqual({ error: true, data: {}, message: 'Unauthorized' });
    });

    it('GET /auth/me returns the profile for a valid session', async () => {
      vi.mocked(authService.validateSession).mockResolvedValue();
      vi.mocked(authService.getProfile).mockResolvedValue({ id: 'u1', username: 'owner' } as never);
      const res = await request(app)
        .get('/auth/me')
        .set('Cookie', await authCookie());
      expect(res.status).toBe(200);
      expect(res.body).toEqual({
        error: false,
        data: { id: 'u1', username: 'owner' },
        message: 'Profile fetched',
      });
      expect(authService.getProfile).toHaveBeenCalledWith('u1');
    });

    it('GET /auth/me returns 401 when the session check fails', async () => {
      vi.mocked(authService.validateSession).mockRejectedValue(
        new AppError(401, 'Session is invalid or expired'),
      );
      const res = await request(app)
        .get('/auth/me')
        .set('Cookie', await authCookie());
      expect(res.status).toBe(401);
      expect(authService.getProfile).not.toHaveBeenCalled();
    });

    it('PATCH /auth/update-password passes the session and body to the service', async () => {
      vi.mocked(authService.validateSession).mockResolvedValue();
      const body = { currentPassword: 'OldPass@123', newPassword: 'NewPass@456' };
      const res = await request(app)
        .patch('/auth/update-password')
        .set('Cookie', await authCookie())
        .send(body);
      expect(res.status).toBe(200);
      expect(res.body.message).toBe('Password updated successfully');
      expect(passwordService.updatePassword).toHaveBeenCalledWith(payload, body);
    });

    it('PATCH /auth/update-password rejects a weak new password', async () => {
      vi.mocked(authService.validateSession).mockResolvedValue();
      const res = await request(app)
        .patch('/auth/update-password')
        .set('Cookie', await authCookie())
        .send({ currentPassword: 'OldPass@123', newPassword: 'short' });
      expect(res.status).toBe(400);
      expect(passwordService.updatePassword).not.toHaveBeenCalled();
    });
  });
});
