import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('../../src/services/api', () => ({
  api: { post: vi.fn(), patch: vi.fn(), get: vi.fn() },
}));

import { api } from '../../src/services/api';
import * as authService from '../../src/services/auth.service';

const body = { error: false, data: {}, message: 'ok' };

describe('auth.service', () => {
  beforeEach(() => {
    vi.resetAllMocks();
    vi.mocked(api.post).mockResolvedValue({ data: body });
    vi.mocked(api.patch).mockResolvedValue({ data: body });
    vi.mocked(api.get).mockResolvedValue({ data: body });
  });

  it('login posts the credentials and returns the response body', async () => {
    const payload = { username: 'owner', password: 'x' };
    expect(await authService.login(payload)).toBe(body);
    expect(api.post).toHaveBeenCalledWith('/auth/login', payload);
  });

  it('refresh posts to the refresh endpoint', async () => {
    await authService.refresh();
    expect(api.post).toHaveBeenCalledWith('/auth/refresh');
  });

  it('logout posts to the logout endpoint', async () => {
    await authService.logout();
    expect(api.post).toHaveBeenCalledWith('/auth/logout');
  });

  it('forgetPassword posts the username', async () => {
    await authService.forgetPassword('teacher');
    expect(api.post).toHaveBeenCalledWith('/auth/forget-password', { username: 'teacher' });
  });

  it('updatePassword patches both passwords', async () => {
    const payload = { currentPassword: 'old', newPassword: 'new-pass-1' };
    await authService.updatePassword(payload);
    expect(api.patch).toHaveBeenCalledWith('/auth/update-password', payload);
  });

  it('getMe gets the profile', async () => {
    expect(await authService.getMe()).toBe(body);
    expect(api.get).toHaveBeenCalledWith('/auth/me');
  });
});
