import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('../../src/hooks/useAuth');
vi.mock('../../src/services', () => ({
  tenantService: {
    listTenants: vi.fn().mockResolvedValue({
      data: {
        items: [],
        total: 0,
        page: 1,
        pageSize: 8,
        counts: { ACTIVE: 0, PROVISIONING: 0, SUSPENDED: 0 },
      },
    }),
  },
  ownerService: { listOwners: vi.fn().mockResolvedValue({ data: { items: [] } }) },
  authService: {},
}));

import type { AuthStatus } from '../../src/context/auth-context';
import { ThemeProvider } from '../../src/context/ThemeProvider';
import { useAuth } from '../../src/hooks/useAuth';
import { AppRoutes } from '../../src/routes/AppRoutes';
import { ownerService, tenantService } from '../../src/services';

const setAuth = (status: AuthStatus) =>
  vi.mocked(useAuth).mockReturnValue({
    user:
      status === 'authenticated'
        ? {
            id: 'u1',
            username: 'owner',
            role: 'SUPER',
            permissions: [],
            mustChangePassword: false,
            fullName: 'Owner',
          }
        : null,
    status,
    login: vi.fn(),
    logout: vi.fn(),
  });

const renderAt = (path: string) =>
  render(
    <ThemeProvider>
      <MemoryRouter initialEntries={[path]}>
        <AppRoutes />
      </MemoryRouter>
    </ThemeProvider>,
  );

describe('AppRoutes', () => {
  beforeEach(() => {
    vi.resetAllMocks();
    vi.mocked(tenantService.listTenants).mockResolvedValue({
      data: {
        items: [],
        total: 0,
        page: 1,
        pageSize: 8,
        counts: { ACTIVE: 0, PROVISIONING: 0, SUSPENDED: 0 },
      },
    } as never);
    vi.mocked(ownerService.listOwners).mockResolvedValue({ data: { items: [] } } as never);
  });

  it('sends a signed-out visitor from a protected page to login', () => {
    setAuth('unauthenticated');
    renderAt('/');
    expect(screen.getByRole('heading', { name: 'Sign in' })).toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: 'Tenants' })).not.toBeInTheDocument();
  });

  it('shows the tenants page to a signed-in user', () => {
    setAuth('authenticated');
    renderAt('/');
    expect(screen.getByRole('heading', { name: 'Tenants' })).toBeInTheDocument();
  });

  it('keeps a signed-in user away from the login page', () => {
    setAuth('authenticated');
    renderAt('/login');
    expect(screen.getByRole('heading', { name: 'Tenants' })).toBeInTheDocument();
  });

  it('shows a loader on both kinds of page while the session is checked', () => {
    setAuth('loading');
    renderAt('/');
    expect(screen.getByRole('status', { name: 'Loading' })).toBeInTheDocument();
  });

  it('shows a loader on the login page while the session is checked', () => {
    setAuth('loading');
    renderAt('/login');
    expect(screen.getByRole('status', { name: 'Loading' })).toBeInTheDocument();
  });

  it('redirects unknown paths to the tenants page', () => {
    setAuth('authenticated');
    renderAt('/does-not-exist');
    expect(screen.getByRole('heading', { name: 'Tenants' })).toBeInTheDocument();
  });
});
