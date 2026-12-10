import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Logo } from '../../src/components/Logo/Logo';

describe('Logo', () => {
  it('shows only the mark by default, large', () => {
    render(<Logo />);
    expect(screen.getByRole('img', { name: 'Worklane logo' })).toHaveClass('wl-logo__mark--lg');
    expect(screen.queryByText('worklane')).not.toBeInTheDocument();
  });

  it('supports the small size', () => {
    render(<Logo size="sm" />);
    expect(screen.getByRole('img', { name: 'Worklane logo' })).toHaveClass('wl-logo__mark--sm');
  });

  it('shows the wordmark when asked', () => {
    render(<Logo withName />);
    expect(screen.getByText('worklane')).toBeInTheDocument();
  });
});
