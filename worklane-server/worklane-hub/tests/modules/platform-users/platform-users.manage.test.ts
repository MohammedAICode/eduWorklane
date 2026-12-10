import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('../../../src/db/prisma.js', () => ({
  prisma: {
    platformUser: { findUnique: vi.fn(), findMany: vi.fn(), create: vi.fn(), update: vi.fn() },
    refreshToken: { deleteMany: vi.fn() },
    $transaction: vi.fn(async (ops: unknown[]) => Promise.all(ops)),
  },
}));

import { prisma } from '../../../src/db/prisma.js';
import * as service from '../../../src/modules/platform-users/platform-users.service.js';

const db = vi.mocked(prisma, true);
const actor = { userId: 'me', role: 'MEMBER', permissions: [] } as never;
const superActor = { userId: 'boss', role: 'SUPER', permissions: [] } as never;

describe('platform users management', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('creates a MEMBER with a hashed password', async () => {
    db.platformUser.findUnique.mockResolvedValue(null);
    await service.createPlatformUser({
      fullName: 'A B',
      username: 'ab',
      password: 'Password@1',
      permissions: [],
    });
    const data = db.platformUser.create.mock.calls[0]![0].data;
    expect(data.role).toBe('MEMBER');
    expect(data.passwordHash).not.toBe('Password@1');
    expect(data).not.toHaveProperty('password');
  });

  it('rejects a duplicate username', async () => {
    db.platformUser.findUnique.mockResolvedValue({ id: 'x' } as never);
    await expect(
      service.createPlatformUser({
        fullName: 'A B',
        username: 'ab',
        password: 'Password@1',
        permissions: [],
      }),
    ).rejects.toMatchObject({ status: 409 });
  });

  it('bumps the token version when permissions change', async () => {
    db.platformUser.findUnique.mockResolvedValue({ id: 'u2', role: 'MEMBER' } as never);
    await service.updatePlatformUser('u2', actor, { permissions: ['tenant:read'] });
    expect(db.platformUser.update.mock.calls[0]![0].data.tokenVersion).toEqual({ increment: 1 });
  });

  it('404s a missing owner', async () => {
    db.platformUser.findUnique.mockResolvedValue(null);
    await expect(
      service.updatePlatformUser('zz', actor, { fullName: 'X Y' }),
    ).rejects.toMatchObject({ status: 404 });
  });

  it('blocks others from editing SUPER but lets SUPER edit itself without touching permissions', async () => {
    db.platformUser.findUnique.mockResolvedValue({ id: 'boss', role: 'SUPER' } as never);
    await expect(
      service.updatePlatformUser('boss', actor, { fullName: 'X Y' }),
    ).rejects.toMatchObject({ status: 403 });
    await service.updatePlatformUser('boss', superActor, {
      fullName: 'New Name',
      permissions: ['tenant:read'],
    });
    const data = db.platformUser.update.mock.calls[0]![0].data;
    expect(data.fullName).toBe('New Name');
    expect(data.permissions).toBeUndefined();
    expect(data.tokenVersion).toBeUndefined();
  });

  it('never changes SUPER status, even by SUPER', async () => {
    db.platformUser.findUnique.mockResolvedValue({ id: 'boss', role: 'SUPER' } as never);
    await expect(
      service.setPlatformUserStatus('boss', superActor, { isActive: false }),
    ).rejects.toMatchObject({ status: 403 });
  });

  it('deactivating signs the member out of every device', async () => {
    db.platformUser.findUnique.mockResolvedValue({ id: 'u2', role: 'MEMBER' } as never);
    await service.setPlatformUserStatus('u2', superActor, { isActive: false });
    expect(db.refreshToken.deleteMany).toHaveBeenCalledWith({ where: { userId: 'u2' } });
    await service.setPlatformUserStatus('u2', superActor, { isActive: true });
    expect(db.refreshToken.deleteMany).toHaveBeenCalledTimes(1);
  });

  it('lists owners without password hashes', async () => {
    await service.listPlatformUsers();
    expect(db.platformUser.findMany.mock.calls[0]![0]!.select).not.toHaveProperty('passwordHash');
  });
});
