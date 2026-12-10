import { describe, expect, it } from 'vitest';
import { prisma } from '../../src/db/prisma.js';

describe('prisma client', () => {
  it('exposes the hub models', () => {
    expect(prisma.platformUser).toBeDefined();
    expect(prisma.refreshToken).toBeDefined();
    expect(prisma.tenant).toBeDefined();
    expect(prisma.outbox).toBeDefined();
  });
});
