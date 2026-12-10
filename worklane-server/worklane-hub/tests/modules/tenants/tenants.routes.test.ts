import request from 'supertest';
import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('../../../src/modules/auth/auth.service.js', () => ({ validateSession: vi.fn() }));
vi.mock('../../../src/modules/tenants/tenants.service.js', () => ({
  listTenants: vi.fn(),
  createTenant: vi.fn(),
  updateTenant: vi.fn(),
  setTenantStatus: vi.fn(),
}));
vi.mock('../../../src/modules/platform-users/platform-users.service.js', () => ({
  listPlatformUsers: vi.fn(),
  createPlatformUser: vi.fn(),
  updatePlatformUser: vi.fn(),
  setPlatformUserStatus: vi.fn(),
}));

import { app } from '../../../src/app.js';
import * as platformUsers from '../../../src/modules/platform-users/platform-users.service.js';
import * as tenants from '../../../src/modules/tenants/tenants.service.js';
import { signAccessToken } from '../../../src/utils/token.js';

const cookie = async (role: string, permissions: string[]) =>
  `wl_access=${await signAccessToken({ userId: 'u1', sessionId: 's1', deviceId: 'd1', role, permissions, tokenVersion: 0 } as never)}`;
const id = '7d0f1b0e-6c0a-4c8e-9a3b-1f2e3d4c5b6a';
const body = { name: 'Smile', slug: 'smile', admin: { fullName: 'Rahul', email: 'r@s.in' } };

describe('tenant and platform user routes', () => {
  beforeEach(() => vi.clearAllMocks());

  it('rejects unauthenticated requests', async () => {
    expect((await request(app).get('/tenants')).status).toBe(401);
  });

  it('forbids a member without the permission', async () => {
    const res = await request(app)
      .get('/tenants')
      .set('Cookie', await cookie('MEMBER', []));
    expect(res.status).toBe(403);
    expect(tenants.listTenants).not.toHaveBeenCalled();
  });

  it('lists tenants with the standard shape', async () => {
    vi.mocked(tenants.listTenants).mockResolvedValue({ items: [] } as never);
    const res = await request(app)
      .get('/tenants?status=ACTIVE')
      .set('Cookie', await cookie('MEMBER', ['tenant:read']));
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ error: false, data: { items: [] }, message: 'Tenants fetched' });
    expect(vi.mocked(tenants.listTenants).mock.calls[0]![0]).toMatchObject({
      status: 'ACTIVE',
      page: 1,
    });
  });

  it('creates a tenant (201) and validates the body', async () => {
    vi.mocked(tenants.createTenant).mockResolvedValue({ id } as never);
    const c = await cookie('SUPER', []);
    expect((await request(app).post('/tenants').set('Cookie', c).send(body)).status).toBe(201);
    expect(
      (
        await request(app)
          .post('/tenants')
          .set('Cookie', c)
          .send({ ...body, slug: 'x' })
      ).status,
    ).toBe(400);
  });

  it('updates a tenant and its status', async () => {
    vi.mocked(tenants.updateTenant).mockResolvedValue({ id } as never);
    vi.mocked(tenants.setTenantStatus).mockResolvedValue({ id } as never);
    const c = await cookie('SUPER', []);
    expect(
      (await request(app).patch(`/tenants/${id}`).set('Cookie', c).send({ name: 'New' })).status,
    ).toBe(200);
    expect(
      (
        await request(app)
          .patch(`/tenants/${id}/status`)
          .set('Cookie', c)
          .send({ status: 'SUSPENDED' })
      ).status,
    ).toBe(200);
    expect(
      (await request(app).patch('/tenants/not-a-uuid').set('Cookie', c).send({ name: 'New' }))
        .status,
    ).toBe(400);
  });

  it('manages platform users only with platform-user:manage', async () => {
    vi.mocked(platformUsers.listPlatformUsers).mockResolvedValue([]);
    vi.mocked(platformUsers.createPlatformUser).mockResolvedValue({ id } as never);
    vi.mocked(platformUsers.updatePlatformUser).mockResolvedValue({ id } as never);
    vi.mocked(platformUsers.setPlatformUserStatus).mockResolvedValue({ id } as never);
    expect(
      (
        await request(app)
          .get('/platform-users')
          .set('Cookie', await cookie('MEMBER', ['tenant:read']))
      ).status,
    ).toBe(403);
    const c = await cookie('MEMBER', ['platform-user:manage']);
    expect((await request(app).get('/platform-users').set('Cookie', c)).body.data).toEqual({
      items: [],
    });
    const user = {
      fullName: 'Asha Rao',
      username: 'asha',
      password: 'Password@1',
      permissions: ['tenant:read'],
    };
    expect((await request(app).post('/platform-users').set('Cookie', c).send(user)).status).toBe(
      201,
    );
    expect(
      (
        await request(app)
          .patch(`/platform-users/${id}`)
          .set('Cookie', c)
          .send({ fullName: 'New Name' })
      ).status,
    ).toBe(200);
    expect(
      (
        await request(app)
          .patch(`/platform-users/${id}/status`)
          .set('Cookie', c)
          .send({ isActive: false })
      ).status,
    ).toBe(200);
  });
});
