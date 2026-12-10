import type { ButtonHTMLAttributes } from 'react';
import { FiLoader } from 'react-icons/fi';
import './Button.css';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  loading?: boolean;
  variant?: 'primary' | 'ghost' | 'danger';
  compact?: boolean;
}

export function Button({
  loading = false,
  variant = 'primary',
  compact = false,
  disabled,
  children,
  ...rest
}: ButtonProps) {
  return (
    <button
      className={`wl-button wl-button--${variant}${compact ? ' wl-button--compact' : ''}`}
      disabled={disabled || loading}
      aria-busy={loading}
      {...rest}
    >
      {loading && <FiLoader className="wl-button__spinner" aria-hidden="true" />}
      {children}
    </button>
  );
}
