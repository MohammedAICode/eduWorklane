import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('../../src/services/api', () => ({
  api: { get: vi.fn(), post: vi.fn(), patch: vi.fn() },
}));

import { api } from '../../src/services/api';
import * as ownerService from '../../src/services/owner.service';
import * as tenantService from '../../src/services/tenant.service';

const http = vi.mocked(api, true);

describe('tenant and owner services', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    http.get.mockResolvedValue({ data: { data: 1 } });
    http.post.mockResolvedValue({ data: { data: 1 } });
    http.patch.mockResolvedValue({ data: { data: 1 } });
  });

  it('lists tenants with query params and drops an empty search', async () => {
    await tenantService.listTenants({ status: 'ACTIVE', search: '', page: 2, pageSize: 8 });
    expect(http.get).toHaveBeenCalledWith('/tenants', {
      params: { status: 'ACTIVE', search: undefined, page: 2, pageSize: 8 },
    });
  });

  it('creates, updates and changes tenant status', async () => {
    const admin = { fullName: 'A B', email: 'a@b.in' };
    await tenantService.createTenant({ name: 'N', slug: 'nn', admin });
    await tenantService.updateTenant('t1', { name: 'N2', admin });
    await tenantService.setTenantStatus('t1', 'SUSPENDED');
    expect(http.post).toHaveBeenCalledWith('/tenants', { name: 'N', slug: 'nn', admin });
    expect(http.patch).toHaveBeenCalledWith('/tenants/t1', { name: 'N2', admin });
    expect(http.patch).toHaveBeenCalledWith('/tenants/t1/status', { status: 'SUSPENDED' });
  });

  it('manages owners', async () => {
    await ownerService.listOwners();
    await ownerService.createOwner({
      fullName: 'A B',
      username: 'ab',
      password: 'x',
      permissions: [],
    });
    await ownerService.updateOwner('o1', { fullName: 'A C', permissions: [] });
    await ownerService.setOwnerStatus('o1', false);
    expect(http.get).toHaveBeenCalledWith('/platform-users');
    expect(http.post).toHaveBeenCalledWith(
      '/platform-users',
      expect.objectContaining({ username: 'ab' }),
    );
    expect(http.patch).toHaveBeenCalledWith('/platform-users/o1', {
      fullName: 'A C',
      permissions: [],
    });
    expect(http.patch).toHaveBeenCalledWith('/platform-users/o1/status', { isActive: false });
  });
});
