import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { AuthShowcase } from '../../src/components/AuthShowcase/AuthShowcase';
import { SHOWCASE } from '../../src/constants/showcase';

describe('AuthShowcase', () => {
  it('shows the headline and the feature card', () => {
    render(<AuthShowcase />);
    expect(screen.getByRole('heading', { name: SHOWCASE.cardTitle })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: SHOWCASE.title })).toBeInTheDocument();
    expect(screen.getByText(SHOWCASE.text)).toBeInTheDocument();
  });

  it('lists every feature', () => {
    render(<AuthShowcase />);
    expect(screen.getAllByRole('listitem')).toHaveLength(SHOWCASE.features.length);
    for (const { title, text } of SHOWCASE.features) {
      expect(screen.getByText(title)).toBeInTheDocument();
      expect(screen.getByText(text)).toBeInTheDocument();
    }
  });
});
