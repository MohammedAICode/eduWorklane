import bcrypt from 'bcrypt';
import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('../../../src/db/prisma.js', () => ({
  prisma: {
    platformUser: { findUnique: vi.fn(), update: vi.fn() },
    refreshToken: { deleteMany: vi.fn() },
    approvalRequest: { findFirst: vi.fn(), create: vi.fn() },
    $transaction: vi.fn(async (ops: unknown[]) => ops),
  },
}));

import { prisma } from '../../../src/db/prisma.js';
import {
  requestPasswordReset,
  updatePassword,
} from '../../../src/modules/auth/password.service.js';

const userFind = vi.mocked(prisma.platformUser.findUnique);
const userUpdate = vi.mocked(prisma.platformUser.update);
const tokenDeleteMany = vi.mocked(prisma.refreshToken.deleteMany);
const requestFind = vi.mocked(prisma.approvalRequest.findFirst);
const requestCreate = vi.mocked(prisma.approvalRequest.create);

const user = {
  id: 'u1',
  username: 'teacher',
  passwordHash: bcrypt.hashSync('OldPass@123', 4),
  role: 'MEMBER',
  isActive: true,
};
const auth = {
  userId: 'u1',
  sessionId: 'current-session',
  deviceId: 'd1',
  role: 'MEMBER',
  permissions: [],
  tokenVersion: 0,
};

describe('updatePassword', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('sets a new hashed password, clears the must-change flag and logs out other devices', async () => {
    userFind.mockResolvedValue(user as never);
    await updatePassword(auth, { currentPassword: 'OldPass@123', newPassword: 'NewPass@456' });
    const data = userUpdate.mock.calls[0]![0].data;
    expect(data.mustChangePassword).toBe(false);
    expect(await bcrypt.compare('NewPass@456', data.passwordHash as string)).toBe(true);
    expect(tokenDeleteMany).toHaveBeenCalledWith({
      where: { userId: 'u1', id: { not: 'current-session' } },
    });
  });

  it('rejects a wrong current password without changing anything', async () => {
    userFind.mockResolvedValue(user as never);
    await expect(
      updatePassword(auth, { currentPassword: 'wrong', newPassword: 'NewPass@456' }),
    ).rejects.toMatchObject({ status: 400, appMessage: 'Current password is incorrect' });
    expect(userUpdate).not.toHaveBeenCalled();
  });

  it('rejects when the user no longer exists', async () => {
    userFind.mockResolvedValue(null);
    await expect(
      updatePassword(auth, { currentPassword: 'a', newPassword: 'NewPass@456' }),
    ).rejects.toMatchObject({ status: 401 });
  });
});

describe('requestPasswordReset', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    requestFind.mockResolvedValue(null);
  });

  it('creates a pending PASSWORD_RESET request that expires in 24 hours', async () => {
    userFind.mockResolvedValue(user as never);
    await requestPasswordReset({ username: 'teacher' });
    const data = requestCreate.mock.calls[0]![0].data;
    expect(data).toMatchObject({ type: 'PASSWORD_RESET', targetUserId: 'u1' });
    const hours = (data.expiresAt as Date).getTime() - Date.now();
    expect(hours).toBeGreaterThan(23.9 * 3600_000);
    expect(hours).toBeLessThanOrEqual(24 * 3600_000);
  });

  it.each([
    ['unknown user', null],
    ['inactive user', { ...user, isActive: false }],
    ['super user', { ...user, role: 'SUPER' }],
  ])('creates nothing for an %s', async (_name, found) => {
    userFind.mockResolvedValue(found as never);
    await requestPasswordReset({ username: 'x' });
    expect(requestCreate).not.toHaveBeenCalled();
  });

  it('does not create a second request while one is pending', async () => {
    userFind.mockResolvedValue(user as never);
    requestFind.mockResolvedValue({ id: 'r1' } as never);
    await requestPasswordReset({ username: 'teacher' });
    expect(requestCreate).not.toHaveBeenCalled();
  });
});
