import bcrypt from 'bcrypt';
import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('../../../src/db/prisma.js', () => {
  const refreshToken = {
    create: vi.fn(),
    findUnique: vi.fn(),
    deleteMany: vi.fn(),
  };
  const platformUser = { findUnique: vi.fn() };
  const prisma = {
    platformUser,
    refreshToken,
    $transaction: vi.fn(async (fn: (tx: unknown) => unknown) => fn({ refreshToken })),
  };
  return { prisma };
});

import { prisma } from '../../../src/db/prisma.js';
import {
  getProfile,
  login,
  logout,
  refreshSession,
  validateSession,
} from '../../../src/modules/auth/auth.service.js';
import { AppError } from '../../../src/utils/app-error.js';
import { hashRefreshToken, verifyAccessToken } from '../../../src/utils/token.js';

const userFind = vi.mocked(prisma.platformUser.findUnique);
const tokenCreate = vi.mocked(prisma.refreshToken.create);
const tokenFind = vi.mocked(prisma.refreshToken.findUnique);
const tokenDeleteMany = vi.mocked(prisma.refreshToken.deleteMany);

const user = {
  id: 'u1',
  username: 'owner',
  passwordHash: bcrypt.hashSync('Secret@123', 4),
  role: 'SUPER',
  permissions: ['tenant:create'],
  isActive: true,
  mustChangePassword: true,
  tokenVersion: 2,
};

const future = () => new Date(Date.now() + 60_000);

describe('auth.service', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    tokenCreate.mockImplementation((async ({ data }: { data: { deviceId: string } }) => ({
      id: 'session-new',
      ...data,
    })) as never);
  });

  describe('login', () => {
    it('stores only a hash of the refresh token and puts the session id in the access token', async () => {
      userFind.mockResolvedValue(user as never);
      const tokens = await login({ username: 'owner', password: 'Secret@123' });
      const stored = tokenCreate.mock.calls[0]![0].data;
      expect(stored.tokenHash).toBe(hashRefreshToken(tokens.refreshToken));
      expect(stored.tokenHash).not.toBe(tokens.refreshToken);
      const claims = await verifyAccessToken(tokens.accessToken);
      expect(claims).toMatchObject({ userId: 'u1', sessionId: 'session-new', tokenVersion: 2 });
      expect(claims.deviceId).toBe(stored.deviceId);
      expect(tokens.mustChangePassword).toBe(true);
    });

    it('gives each login its own device id', async () => {
      userFind.mockResolvedValue(user as never);
      await login({ username: 'owner', password: 'Secret@123' });
      await login({ username: 'owner', password: 'Secret@123' });
      const [a, b] = tokenCreate.mock.calls.map((c) => c[0].data.deviceId);
      expect(a).not.toBe(b);
    });

    it.each([
      ['unknown user', null, 'Secret@123'],
      ['wrong password', user, 'nope'],
      ['inactive user', { ...user, isActive: false }, 'Secret@123'],
    ])('rejects %s with the same error', async (_name, found, password) => {
      userFind.mockResolvedValue(found as never);
      await expect(login({ username: 'owner', password })).rejects.toMatchObject({
        status: 401,
        appMessage: 'Invalid username or password',
      });
      expect(tokenCreate).not.toHaveBeenCalled();
    });
  });

  describe('refreshSession', () => {
    const session = {
      id: 'session-old',
      userId: 'u1',
      deviceId: 'device-1',
      expiresAt: future(),
      user,
    };

    it('deletes the old record, then stores a new one for the same device', async () => {
      tokenFind.mockResolvedValue(session as never);
      tokenDeleteMany.mockResolvedValue({ count: 1 });
      const tokens = await refreshSession('raw-token');
      expect(tokenFind).toHaveBeenCalledWith(
        expect.objectContaining({ where: { tokenHash: hashRefreshToken('raw-token') } }),
      );
      expect(tokenDeleteMany).toHaveBeenCalledWith({ where: { id: 'session-old' } });
      expect(tokenDeleteMany.mock.invocationCallOrder[0]).toBeLessThan(
        tokenCreate.mock.invocationCallOrder[0]!,
      );
      expect(tokenCreate.mock.calls[0]![0].data.deviceId).toBe('device-1');
      expect(tokens.refreshToken).not.toBe('raw-token');
      expect((await verifyAccessToken(tokens.accessToken)).sessionId).toBe('session-new');
    });

    it('rejects when no token is given or the token is unknown', async () => {
      await expect(refreshSession(undefined)).rejects.toBeInstanceOf(AppError);
      tokenFind.mockResolvedValue(null);
      await expect(refreshSession('unknown')).rejects.toMatchObject({ status: 401 });
    });

    it('deletes and rejects an expired token', async () => {
      tokenFind.mockResolvedValue({ ...session, expiresAt: new Date(Date.now() - 1) } as never);
      await expect(refreshSession('raw-token')).rejects.toMatchObject({ status: 401 });
      expect(tokenDeleteMany).toHaveBeenCalledWith({ where: { id: 'session-old' } });
      expect(tokenCreate).not.toHaveBeenCalled();
    });

    it('rejects when the token was already rotated by a concurrent request', async () => {
      tokenFind.mockResolvedValue(session as never);
      tokenDeleteMany.mockResolvedValue({ count: 0 });
      await expect(refreshSession('raw-token')).rejects.toMatchObject({ status: 401 });
      expect(tokenCreate).not.toHaveBeenCalled();
    });

    it('rejects when the user is inactive', async () => {
      tokenFind.mockResolvedValue({ ...session, user: { ...user, isActive: false } } as never);
      await expect(refreshSession('raw-token')).rejects.toMatchObject({ status: 401 });
    });
  });

  describe('logout', () => {
    it('deletes the record for the given refresh token', async () => {
      await logout('raw-token');
      expect(tokenDeleteMany).toHaveBeenCalledWith({
        where: { tokenHash: hashRefreshToken('raw-token') },
      });
    });

    it('does nothing without a token', async () => {
      await logout(undefined);
      expect(tokenDeleteMany).not.toHaveBeenCalled();
    });
  });

  describe('validateSession', () => {
    const auth = {
      userId: 'u1',
      sessionId: 's1',
      deviceId: 'd1',
      role: 'SUPER',
      permissions: [],
      tokenVersion: 2,
    };
    const session = { userId: 'u1', expiresAt: future(), user };

    it('passes for a live session of an active user at the same token version', async () => {
      tokenFind.mockResolvedValue(session as never);
      await expect(validateSession(auth)).resolves.toBeUndefined();
    });

    it.each([
      ['session record is gone', null],
      ['record belongs to another user', { ...session, userId: 'other' }],
      ['record expired', { ...session, expiresAt: new Date(Date.now() - 1) }],
      ['user disabled', { ...session, user: { ...user, isActive: false } }],
      ['token version changed', { ...session, user: { ...user, tokenVersion: 3 } }],
    ])('rejects when the %s', async (_name, found) => {
      tokenFind.mockResolvedValue(found as never);
      await expect(validateSession(auth)).rejects.toMatchObject({ status: 401 });
    });
  });

  describe('getProfile', () => {
    it('returns the profile fields only', async () => {
      userFind.mockResolvedValue({ id: 'u1', username: 'owner' } as never);
      expect(await getProfile('u1')).toEqual({ id: 'u1', username: 'owner' });
      expect(userFind).toHaveBeenCalledWith(
        expect.objectContaining({
          select: expect.not.objectContaining({ passwordHash: expect.anything() }),
        }),
      );
    });

    it('rejects when the user no longer exists', async () => {
      userFind.mockResolvedValue(null);
      await expect(getProfile('gone')).rejects.toMatchObject({ status: 401 });
    });
  });
});
