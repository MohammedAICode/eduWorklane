import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Alert } from '../../src/components/Alert/Alert';

describe('Alert', () => {
  it('shows the message with the alert role', () => {
    render(<Alert message="Invalid username or password" />);
    expect(screen.getByRole('alert')).toHaveTextContent('Invalid username or password');
  });
});
