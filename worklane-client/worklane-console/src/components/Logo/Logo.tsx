import { LuAlignLeft } from 'react-icons/lu';
import './Logo.css';

interface LogoProps {
  size?: 'sm' | 'lg';
  withName?: boolean;
}

export function Logo({ size = 'lg', withName = false }: LogoProps) {
  return (
    <span className="wl-logo">
      <span
        className={`wl-logo__mark wl-logo__mark--${size}`}
        role="img"
        aria-label="Worklane logo"
      >
        <LuAlignLeft strokeWidth={3} aria-hidden="true" />
      </span>
      {withName && <span className={`wl-logo__name wl-logo__name--${size}`}>worklane</span>}
    </span>
  );
}
