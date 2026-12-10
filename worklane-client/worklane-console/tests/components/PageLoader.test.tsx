import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { PageLoader } from '../../src/components/PageLoader/PageLoader';

describe('PageLoader', () => {
  it('announces loading', () => {
    render(<PageLoader />);
    expect(screen.getByRole('status', { name: 'Loading' })).toBeInTheDocument();
  });
});
