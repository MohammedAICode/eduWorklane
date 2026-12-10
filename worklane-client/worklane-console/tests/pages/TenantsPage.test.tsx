import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('../../src/hooks/useAuth');
vi.mock('../../src/services', () => ({
  tenantService: {
    listTenants: vi.fn(),
    createTenant: vi.fn(),
    updateTenant: vi.fn(),
    setTenantStatus: vi.fn(),
  },
}));

import { useAuth } from '../../src/hooks/useAuth';
import { TenantsPage } from '../../src/pages/TenantsPage/TenantsPage';
import { tenantService } from '../../src/services';

const tenant = (over: object) => ({
  id: 't1',
  name: 'Smile School',
  slug: 'smile',
  status: 'ACTIVE',
  adminName: 'Rahul Mehta',
  adminEmail: 'rahul@smile.in',
  adminPhone: null,
  createdAt: '2026-10-14T10:00:00.000Z',
  ...over,
});

const list = (items: object[]) =>
  vi.mocked(tenantService.listTenants).mockResolvedValue({
    error: false,
    message: '',
    data: {
      items,
      total: items.length,
      page: 1,
      pageSize: 8,
      counts: { ACTIVE: 1, PROVISIONING: 1, SUSPENDED: 0 },
    },
  } as never);

const signIn = (role = 'SUPER') =>
  vi.mocked(useAuth).mockReturnValue({
    user: {
      id: 'u1',
      username: 'o',
      fullName: 'O',
      role,
      permissions: [],
      mustChangePassword: false,
    },
    status: 'authenticated',
    login: vi.fn(),
    logout: vi.fn(),
  });

describe('TenantsPage', () => {
  beforeEach(() => {
    vi.resetAllMocks();
    signIn();
  });

  it('lists tenants with their counts and status', async () => {
    list([
      tenant({}),
      tenant({ id: 't2', name: 'Pending Co', slug: 'pending', status: 'PROVISIONING' }),
    ]);
    render(<TenantsPage />);
    expect(await screen.findByText('Smile School')).toBeInTheDocument();
    expect(screen.getByText('smile.worklane.app')).toBeInTheDocument();
    expect(screen.getAllByText('Pending')).toHaveLength(2);
    expect(screen.getByRole('tab', { name: /All/ })).toHaveTextContent('2');
  });

  it('shows an empty message', async () => {
    list([]);
    render(<TenantsPage />);
    expect(await screen.findByText('No tenants found.')).toBeInTheDocument();
  });

  it('filters by tab', async () => {
    list([tenant({})]);
    render(<TenantsPage />);
    await screen.findByText('Smile School');
    await userEvent.click(screen.getByRole('tab', { name: /Active/ }));
    await waitFor(() =>
      expect(vi.mocked(tenantService.listTenants)).toHaveBeenLastCalledWith(
        expect.objectContaining({ status: 'ACTIVE', page: 1 }),
      ),
    );
  });

  it('creates a tenant from the drawer and fills the slug from the name', async () => {
    list([tenant({})]);
    vi.mocked(tenantService.createTenant).mockResolvedValue({} as never);
    render(<TenantsPage />);
    await screen.findByText('Smile School');
    await userEvent.click(screen.getByRole('button', { name: /New tenant/ }));
    await userEvent.type(screen.getByLabelText('Tenant name'), 'Green Valley');
    expect(screen.getByLabelText('Workspace URL')).toHaveValue('green-valley');
    await userEvent.type(screen.getAllByLabelText('Full name')[0]!, 'Asha Rao');
    await userEvent.type(screen.getByLabelText('Email address'), 'asha@gv.in');
    await userEvent.click(screen.getByRole('button', { name: 'Create tenant' }));
    await waitFor(() =>
      expect(tenantService.createTenant).toHaveBeenCalledWith({
        name: 'Green Valley',
        slug: 'green-valley',
        admin: { fullName: 'Asha Rao', email: 'asha@gv.in', phone: undefined },
      }),
    );
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
  });

  it('shows the server error inside the drawer', async () => {
    list([]);
    vi.mocked(tenantService.createTenant).mockRejectedValue(new Error('boom'));
    render(<TenantsPage />);
    await screen.findByText('No tenants found.');
    await userEvent.click(screen.getByRole('button', { name: /New tenant/ }));
    await userEvent.type(screen.getByLabelText('Tenant name'), 'Green Valley');
    await userEvent.type(screen.getAllByLabelText('Full name')[0]!, 'Asha Rao');
    await userEvent.type(screen.getByLabelText('Email address'), 'asha@gv.in');
    await userEvent.click(screen.getByRole('button', { name: 'Create tenant' }));
    expect(await screen.findByRole('alert')).toBeInTheDocument();
  });

  it('edits a tenant without letting the slug change', async () => {
    list([tenant({})]);
    vi.mocked(tenantService.updateTenant).mockResolvedValue({} as never);
    render(<TenantsPage />);
    await screen.findByText('Smile School');
    await userEvent.click(screen.getByRole('button', { name: 'Edit tenant' }));
    expect(screen.getByLabelText('Workspace URL')).toBeDisabled();
    await userEvent.click(screen.getByRole('button', { name: 'Save changes' }));
    await waitFor(() =>
      expect(tenantService.updateTenant).toHaveBeenCalledWith('t1', {
        name: 'Smile School',
        admin: { fullName: 'Rahul Mehta', email: 'rahul@smile.in', phone: undefined },
      }),
    );
  });

  it('deactivates an active tenant after confirmation and blocks pending ones', async () => {
    list([tenant({}), tenant({ id: 't2', name: 'Pending Co', status: 'PROVISIONING' })]);
    vi.mocked(tenantService.setTenantStatus).mockResolvedValue({} as never);
    render(<TenantsPage />);
    await screen.findByText('Smile School');
    const buttons = screen.getAllByRole('button', { name: 'Deactivate' });
    expect(buttons[1]).toBeDisabled();
    await userEvent.click(buttons[0]!);
    expect(
      screen.getByRole('alertdialog', { name: 'Deactivate Smile School?' }),
    ).toBeInTheDocument();
    await userEvent.click(screen.getAllByRole('button', { name: 'Deactivate' }).at(-1)!);
    await waitFor(() =>
      expect(tenantService.setTenantStatus).toHaveBeenCalledWith('t1', 'SUSPENDED'),
    );
  });

  it('hides actions the member has no permission for', async () => {
    signIn('MEMBER');
    list([tenant({})]);
    render(<TenantsPage />);
    await screen.findByText('Smile School');
    expect(screen.queryByRole('button', { name: /New tenant/ })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Edit tenant' })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Deactivate' })).not.toBeInTheDocument();
  });

  it('shows a load error', async () => {
    vi.mocked(tenantService.listTenants).mockRejectedValue(new Error('x'));
    render(<TenantsPage />);
    expect(await screen.findByRole('alert')).toBeInTheDocument();
  });
});
