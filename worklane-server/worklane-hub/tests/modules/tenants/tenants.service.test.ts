import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('../../../src/db/prisma.js', () => {
  const prisma = {
    tenant: {
      findMany: vi.fn(),
      count: vi.fn(),
      groupBy: vi.fn(),
      findUnique: vi.fn(),
      create: vi.fn(),
      update: vi.fn(),
    },
    outbox: { create: vi.fn() },
    $transaction: vi.fn(),
  };
  prisma.$transaction.mockImplementation((fn: (tx: unknown) => unknown) => fn(prisma));
  return { prisma };
});

import { prisma } from '../../../src/db/prisma.js';
import * as service from '../../../src/modules/tenants/tenants.service.js';

const db = vi.mocked(prisma, true);
const input = { name: 'Smile', slug: 'smile', admin: { fullName: 'Rahul', email: 'r@s.in' } };

describe('tenants service', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    db.$transaction.mockImplementation(((fn: (tx: unknown) => unknown) => fn(prisma)) as never);
  });

  it('lists tenants with per-status counts', async () => {
    db.tenant.findMany.mockResolvedValue([{ id: '1' }] as never);
    db.tenant.count.mockResolvedValue(1 as never);
    db.tenant.groupBy.mockResolvedValue([{ status: 'ACTIVE', _count: 3 }] as never);
    const result = await service.listTenants({ page: 2, pageSize: 8, search: 'sm' });
    expect(result.counts).toEqual({ ACTIVE: 3, PROVISIONING: 0, SUSPENDED: 0 });
    expect(db.tenant.findMany.mock.calls[0]![0]).toMatchObject({ skip: 8, take: 8 });
    expect(db.tenant.findMany.mock.calls[0]![0]!.where!.OR).toHaveLength(4);
  });

  it('creates the tenant and an outbox row together', async () => {
    db.tenant.findUnique.mockResolvedValue(null);
    db.tenant.create.mockResolvedValue({ id: 't1' } as never);
    await service.createTenant(input);
    expect(db.tenant.create.mock.calls[0]![0].data).toMatchObject({
      slug: 'smile',
      adminName: 'Rahul',
    });
    expect(db.outbox.create.mock.calls[0]![0].data).toMatchObject({
      type: 'ADMIN_PROVISION',
      idempotencyKey: 'provision-admin:t1',
    });
  });

  it('rejects reserved and taken slugs', async () => {
    await expect(service.createTenant({ ...input, slug: 'admin' })).rejects.toMatchObject({
      status: 409,
    });
    db.tenant.findUnique.mockResolvedValue({ id: 'x' } as never);
    await expect(service.createTenant(input)).rejects.toMatchObject({ status: 409 });
    expect(db.tenant.create).not.toHaveBeenCalled();
  });

  it('updates an existing tenant and 404s a missing one', async () => {
    db.tenant.findUnique.mockResolvedValue({ id: 't1' } as never);
    await service.updateTenant('t1', { name: 'New', admin: { email: 'n@s.in' } });
    expect(db.tenant.update.mock.calls[0]![0].data).toMatchObject({
      name: 'New',
      adminEmail: 'n@s.in',
    });
    db.tenant.findUnique.mockResolvedValue(null);
    await expect(service.updateTenant('t2', { name: 'x' })).rejects.toMatchObject({ status: 404 });
  });

  it('changes status only after provisioning is done', async () => {
    db.tenant.findUnique.mockResolvedValue({ id: 't1', status: 'PROVISIONING' } as never);
    await expect(service.setTenantStatus('t1', { status: 'ACTIVE' })).rejects.toMatchObject({
      status: 409,
    });
    db.tenant.findUnique.mockResolvedValue({ id: 't1', status: 'ACTIVE' } as never);
    await service.setTenantStatus('t1', { status: 'SUSPENDED' });
    expect(db.tenant.update.mock.calls[0]![0].data).toEqual({ status: 'SUSPENDED' });
    db.tenant.findUnique.mockResolvedValue(null);
    await expect(service.setTenantStatus('t3', { status: 'ACTIVE' })).rejects.toMatchObject({
      status: 404,
    });
  });
});
