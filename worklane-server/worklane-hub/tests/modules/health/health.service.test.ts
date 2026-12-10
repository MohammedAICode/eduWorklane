import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('../../../src/db/prisma.js', () => ({ prisma: { $queryRaw: vi.fn() } }));

import { prisma } from '../../../src/db/prisma.js';
import { checkDatabase } from '../../../src/modules/health/health.service.js';

const queryRaw = vi.mocked(prisma.$queryRaw);

describe('checkDatabase', () => {
  beforeEach(() => {
    queryRaw.mockReset();
  });

  it('resolves when the query succeeds', async () => {
    queryRaw.mockResolvedValue([{ '?column?': 1 }]);
    await expect(checkDatabase()).resolves.toBeUndefined();
    expect(queryRaw).toHaveBeenCalledOnce();
  });

  it('rejects when the database is unreachable', async () => {
    queryRaw.mockRejectedValue(new Error('connection refused'));
    await expect(checkDatabase()).rejects.toThrow('connection refused');
  });
});
