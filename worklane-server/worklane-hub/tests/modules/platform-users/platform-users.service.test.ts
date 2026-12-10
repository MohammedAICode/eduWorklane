import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('../../../src/db/prisma.js', () => ({
  prisma: { platformUser: { findUnique: vi.fn(), create: vi.fn() } },
}));

import { prisma } from '../../../src/db/prisma.js';
import { ensureSuperUser } from '../../../src/modules/platform-users/platform-users.service.js';

const findUnique = vi.mocked(prisma.platformUser.findUnique);
const create = vi.mocked(prisma.platformUser.create);

describe('ensureSuperUser', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('creates a SUPER user with a hashed password when none exists', async () => {
    findUnique.mockResolvedValue(null);
    expect(await ensureSuperUser('owner', 'ChangeMe@123')).toBe(true);
    const data = create.mock.calls[0]![0].data;
    expect(data.username).toBe('owner');
    expect(data.role).toBe('SUPER');
    expect(data.passwordHash).not.toBe('ChangeMe@123');
  });

  it('does nothing when the user already exists', async () => {
    findUnique.mockResolvedValue({ id: '1' } as never);
    expect(await ensureSuperUser('owner', 'ChangeMe@123')).toBe(false);
    expect(create).not.toHaveBeenCalled();
  });
});
