import type { ButtonHTMLAttributes, ReactNode } from 'react';
import './IconButton.css';

interface IconButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  label: string;
  children: ReactNode;
  tone?: 'default' | 'danger';
}

export function IconButton({ label, children, tone = 'default', ...rest }: IconButtonProps) {
  return (
    <button
      type="button"
      className={`wl-icon-button wl-icon-button--${tone}`}
      aria-label={label}
      title={label}
      {...rest}
    >
      {children}
    </button>
  );
}
