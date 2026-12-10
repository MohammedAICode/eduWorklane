import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('../../src/services', () => ({
  authService: { getMe: vi.fn(), login: vi.fn(), logout: vi.fn() },
  setSessionExpiredHandler: vi.fn(),
}));

import { AuthProvider } from '../../src/context/AuthProvider';
import { useAuth } from '../../src/hooks/useAuth';
import { authService, setSessionExpiredHandler } from '../../src/services';

const user = {
  id: 'u1',
  username: 'owner',
  fullName: 'Owner',
  role: 'SUPER',
  permissions: [],
  mustChangePassword: false,
};

function Probe() {
  const { status, user: current, login, logout } = useAuth();
  return (
    <div>
      <span data-testid="status">{status}</span>
      <span data-testid="name">{current?.username ?? 'none'}</span>
      <button onClick={() => login('owner', 'pw').catch(() => {})}>login</button>
      <button onClick={logout}>logout</button>
    </div>
  );
}

const renderProbe = () =>
  render(
    <AuthProvider>
      <Probe />
    </AuthProvider>,
  );

describe('AuthProvider', () => {
  beforeEach(() => {
    vi.resetAllMocks();
  });

  it('starts loading, then authenticated when the profile loads', async () => {
    vi.mocked(authService.getMe).mockResolvedValue({ error: false, data: user, message: '' });
    renderProbe();
    expect(screen.getByTestId('status')).toHaveTextContent('loading');
    await waitFor(() => expect(screen.getByTestId('status')).toHaveTextContent('authenticated'));
    expect(screen.getByTestId('name')).toHaveTextContent('owner');
  });

  it('becomes unauthenticated when the profile call fails', async () => {
    vi.mocked(authService.getMe).mockRejectedValue(new Error('401'));
    renderProbe();
    await waitFor(() => expect(screen.getByTestId('status')).toHaveTextContent('unauthenticated'));
    expect(screen.getByTestId('name')).toHaveTextContent('none');
  });

  it('logs in, then loads the profile', async () => {
    vi.mocked(authService.getMe)
      .mockRejectedValueOnce(new Error('401'))
      .mockResolvedValueOnce({ error: false, data: user, message: '' });
    vi.mocked(authService.login).mockResolvedValue({
      error: false,
      data: { mustChangePassword: false },
      message: '',
    });
    renderProbe();
    await waitFor(() => expect(screen.getByTestId('status')).toHaveTextContent('unauthenticated'));
    await userEvent.click(screen.getByText('login'));
    await waitFor(() => expect(screen.getByTestId('status')).toHaveTextContent('authenticated'));
    expect(authService.login).toHaveBeenCalledWith({
      username: 'owner',
      password: 'pw',
    });
  });

  it('stays unauthenticated when login fails', async () => {
    vi.mocked(authService.getMe).mockRejectedValue(new Error('401'));
    vi.mocked(authService.login).mockRejectedValue(new Error('bad'));
    renderProbe();
    await waitFor(() => expect(screen.getByTestId('status')).toHaveTextContent('unauthenticated'));
    await userEvent.click(screen.getByText('login'));
    expect(screen.getByTestId('status')).toHaveTextContent('unauthenticated');
  });

  it('logs out and clears the user, even if the request fails', async () => {
    vi.mocked(authService.getMe).mockResolvedValue({ error: false, data: user, message: '' });
    vi.mocked(authService.logout).mockRejectedValue(new Error('network'));
    renderProbe();
    await waitFor(() => expect(screen.getByTestId('status')).toHaveTextContent('authenticated'));
    await userEvent.click(screen.getByText('logout'));
    await waitFor(() => expect(screen.getByTestId('status')).toHaveTextContent('unauthenticated'));
  });

  it('clears the user when the session expires', async () => {
    vi.mocked(authService.getMe).mockResolvedValue({ error: false, data: user, message: '' });
    renderProbe();
    await waitFor(() => expect(screen.getByTestId('status')).toHaveTextContent('authenticated'));
    const onExpired = vi.mocked(setSessionExpiredHandler).mock.calls[0]![0];
    onExpired();
    await waitFor(() => expect(screen.getByTestId('status')).toHaveTextContent('unauthenticated'));
  });
});
