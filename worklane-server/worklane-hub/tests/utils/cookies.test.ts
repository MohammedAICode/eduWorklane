import type { Response } from 'express';
import { describe, expect, it, vi } from 'vitest';
import { clearAuthCookies, setAuthCookies } from '../../src/utils/cookies.js';

const buildRes = () => ({ cookie: vi.fn(), clearCookie: vi.fn() }) as unknown as Response;

describe('auth cookies', () => {
  it('sets httpOnly access and refresh cookies with the right lifetimes and paths', () => {
    const res = buildRes();
    setAuthCookies(res, 'access-value', 'refresh-value');
    expect(res.cookie).toHaveBeenCalledWith(
      'wl_access',
      'access-value',
      expect.objectContaining({ httpOnly: true, path: '/', maxAge: 10 * 60 * 1000 }),
    );
    expect(res.cookie).toHaveBeenCalledWith(
      'wl_refresh',
      'refresh-value',
      expect.objectContaining({ httpOnly: true, path: '/auth', maxAge: 6 * 60 * 60 * 1000 }),
    );
  });

  it('clears both cookies on their own paths', () => {
    const res = buildRes();
    clearAuthCookies(res);
    expect(res.clearCookie).toHaveBeenCalledWith(
      'wl_access',
      expect.objectContaining({ path: '/' }),
    );
    expect(res.clearCookie).toHaveBeenCalledWith(
      'wl_refresh',
      expect.objectContaining({ path: '/auth' }),
    );
  });
});
