import { AxiosError, type AxiosResponse } from 'axios';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('../../src/hooks/useAuth');

import { ThemeProvider } from '../../src/context/ThemeProvider';
import { useAuth } from '../../src/hooks/useAuth';
import { LoginPage } from '../../src/pages/LoginPage/LoginPage';

const login = vi.fn();

const renderLogin = (entry: string | { pathname: string; state?: unknown } = '/login') =>
  render(
    <ThemeProvider>
      <MemoryRouter initialEntries={[entry]}>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/" element={<div>home page</div>} />
          <Route path="/schools" element={<div>schools page</div>} />
        </Routes>
      </MemoryRouter>
    </ThemeProvider>,
  );

const fill = async (username: string, password: string) => {
  await userEvent.type(screen.getByLabelText('Username'), username);
  await userEvent.type(screen.getByLabelText('Password'), password);
  await userEvent.click(screen.getByRole('button', { name: 'Sign in' }));
};

describe('LoginPage', () => {
  beforeEach(() => {
    vi.resetAllMocks();
    vi.mocked(useAuth).mockReturnValue({
      user: null,
      status: 'unauthenticated',
      login,
      logout: vi.fn(),
    });
  });

  it('shows the logo and a theme toggle', () => {
    renderLogin();
    expect(screen.getByRole('img', { name: 'Worklane logo' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Switch to dark mode' })).toBeInTheDocument();
  });

  it('shows the brand panel next to the form', () => {
    renderLogin();
    expect(screen.getByText('worklane')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Launch a school in minutes' })).toBeInTheDocument();
  });

  it('renders the form', () => {
    renderLogin();
    expect(screen.getByRole('heading', { name: 'Sign in' })).toBeInTheDocument();
    expect(screen.getByLabelText('Username')).toBeRequired();
    expect(screen.getByLabelText('Password')).toBeRequired();
  });

  it('logs in with a trimmed username and goes to the home page', async () => {
    login.mockResolvedValue(undefined);
    renderLogin();
    await fill('  owner ', 'ChangeMe@123');
    expect(login).toHaveBeenCalledWith('owner', 'ChangeMe@123');
    expect(await screen.findByText('home page')).toBeInTheDocument();
  });

  it('returns to the page the user was sent from', async () => {
    login.mockResolvedValue(undefined);
    renderLogin({ pathname: '/login', state: { from: { pathname: '/schools' } } });
    await fill('owner', 'pw');
    expect(await screen.findByText('schools page')).toBeInTheDocument();
  });

  it('shows the API error message and lets the user try again', async () => {
    const response = { status: 401, data: { message: 'Invalid username or password' } };
    login.mockRejectedValue(
      new AxiosError('failed', undefined, undefined, undefined, response as AxiosResponse),
    );
    renderLogin();
    await fill('owner', 'wrong');
    expect(await screen.findByRole('alert')).toHaveTextContent('Invalid username or password');
    expect(screen.getByRole('button', { name: 'Sign in' })).toBeEnabled();
    expect(screen.queryByText('home page')).not.toBeInTheDocument();
  });

  it('disables the button while signing in', async () => {
    let finish: () => void = () => {};
    login.mockReturnValue(new Promise<void>((resolve) => (finish = resolve)));
    renderLogin();
    await fill('owner', 'pw');
    expect(screen.getByRole('button', { name: 'Sign in' })).toBeDisabled();
    finish();
    await waitFor(() => expect(screen.getByText('home page')).toBeInTheDocument());
  });

  it('clears the previous error on the next attempt', async () => {
    login.mockRejectedValueOnce(new Error('bad')).mockResolvedValueOnce(undefined);
    renderLogin();
    await fill('owner', 'wrong');
    expect(await screen.findByRole('alert')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Sign in' }));
    await waitFor(() => expect(screen.queryByRole('alert')).not.toBeInTheDocument());
  });
});
