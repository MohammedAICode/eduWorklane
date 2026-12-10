import './StatusBadge.css';

interface StatusBadgeProps {
  label: string;
  tone: 'success' | 'warning' | 'neutral';
}

export function StatusBadge({ label, tone }: StatusBadgeProps) {
  return (
    <span className={`wl-badge wl-badge--${tone}`}>
      <span className="wl-badge__dot" aria-hidden="true" />
      {label}
    </span>
  );
}
