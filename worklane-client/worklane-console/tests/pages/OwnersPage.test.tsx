import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('../../src/hooks/useAuth');
vi.mock('../../src/services', () => ({
  ownerService: {
    listOwners: vi.fn(),
    createOwner: vi.fn(),
    updateOwner: vi.fn(),
    setOwnerStatus: vi.fn(),
  },
}));

import { useAuth } from '../../src/hooks/useAuth';
import { OwnersPage } from '../../src/pages/OwnersPage/OwnersPage';
import { ownerService } from '../../src/services';

const owners = [
  {
    id: 'boss',
    username: 'owner',
    fullName: 'Platform Owner',
    role: 'SUPER',
    permissions: [],
    isActive: true,
    createdAt: '',
  },
  {
    id: 'm1',
    username: 'asha',
    fullName: 'Asha Rao',
    role: 'MEMBER',
    permissions: ['tenant:read'],
    isActive: true,
    createdAt: '',
  },
];

describe('OwnersPage', () => {
  beforeEach(() => {
    vi.resetAllMocks();
    vi.mocked(useAuth).mockReturnValue({
      user: {
        id: 'boss',
        username: 'owner',
        fullName: 'Platform Owner',
        role: 'SUPER',
        permissions: [],
        mustChangePassword: false,
      },
      status: 'authenticated',
      login: vi.fn(),
      logout: vi.fn(),
    });
    vi.mocked(ownerService.listOwners).mockResolvedValue({
      error: false,
      message: '',
      data: { items: owners },
    } as never);
  });

  it('lists owners with a Super badge and full access for the platform owner', async () => {
    render(<OwnersPage />);
    expect(await screen.findByText('Asha Rao')).toBeInTheDocument();
    expect(screen.getByText('Super')).toBeInTheDocument();
    expect(screen.getByText('Full access')).toBeInTheDocument();
    expect(screen.getByText('1 permissions')).toBeInTheDocument();
  });

  it('never offers deactivation for the super user', async () => {
    render(<OwnersPage />);
    await screen.findByText('Asha Rao');
    expect(screen.getAllByRole('button', { name: 'Deactivate' })).toHaveLength(1);
  });

  it('creates an owner with the chosen permissions', async () => {
    vi.mocked(ownerService.createOwner).mockResolvedValue({} as never);
    render(<OwnersPage />);
    await screen.findByText('Asha Rao');
    await userEvent.click(screen.getByRole('button', { name: /New owner/ }));
    await userEvent.type(screen.getByLabelText('Full name'), 'Ravi Kumar');
    await userEvent.type(screen.getByLabelText('Username'), 'ravi');
    await userEvent.type(screen.getByLabelText('Temporary password'), 'Password@1');
    await userEvent.click(screen.getByLabelText('View tenants'));
    await userEvent.click(screen.getByRole('button', { name: 'Create owner' }));
    await waitFor(() =>
      expect(ownerService.createOwner).toHaveBeenCalledWith({
        fullName: 'Ravi Kumar',
        username: 'ravi',
        password: 'Password@1',
        permissions: ['tenant:read'],
      }),
    );
  });

  it('edits a member and toggles a permission off', async () => {
    vi.mocked(ownerService.updateOwner).mockResolvedValue({} as never);
    render(<OwnersPage />);
    await screen.findByText('Asha Rao');
    await userEvent.click(screen.getAllByRole('button', { name: 'Edit tenant' })[1]!);
    await userEvent.click(screen.getByLabelText('View tenants'));
    await userEvent.click(screen.getByRole('button', { name: 'Save changes' }));
    await waitFor(() =>
      expect(ownerService.updateOwner).toHaveBeenCalledWith('m1', {
        fullName: 'Asha Rao',
        permissions: [],
      }),
    );
  });

  it('lets the super user edit itself with no permission list', async () => {
    render(<OwnersPage />);
    await screen.findByText('Asha Rao');
    await userEvent.click(screen.getAllByRole('button', { name: 'Edit tenant' })[0]!);
    expect(screen.getAllByText('Full access').length).toBeGreaterThan(1);
  });

  it('deactivates a member after confirmation', async () => {
    vi.mocked(ownerService.setOwnerStatus).mockResolvedValue({} as never);
    render(<OwnersPage />);
    await screen.findByText('Asha Rao');
    await userEvent.click(screen.getByRole('button', { name: 'Deactivate' }));
    await userEvent.click(screen.getAllByRole('button', { name: 'Deactivate' }).at(-1)!);
    await waitFor(() => expect(ownerService.setOwnerStatus).toHaveBeenCalledWith('m1', false));
  });
});
