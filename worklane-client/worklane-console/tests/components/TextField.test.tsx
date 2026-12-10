import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { TextField } from '../../src/components/TextField/TextField';

describe('TextField', () => {
  it('links the label to the input', async () => {
    render(<TextField label="Username" />);
    await userEvent.type(screen.getByLabelText('Username'), 'owner');
    expect(screen.getByLabelText('Username')).toHaveValue('owner');
  });

  it('shows an icon when given', () => {
    render(<TextField label="Username" icon={<svg data-testid="icon" />} />);
    expect(screen.getByTestId('icon')).toBeInTheDocument();
  });

  it('has no visibility toggle for a normal field', () => {
    render(<TextField label="Username" />);
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });

  it('toggles password visibility', async () => {
    render(<TextField label="Password" type="password" />);
    const input = screen.getByLabelText('Password');
    expect(input).toHaveAttribute('type', 'password');
    await userEvent.click(screen.getByRole('button', { name: 'Show password' }));
    expect(input).toHaveAttribute('type', 'text');
    await userEvent.click(screen.getByRole('button', { name: 'Hide password' }));
    expect(input).toHaveAttribute('type', 'password');
  });
});
