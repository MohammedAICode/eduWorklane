import type { ReactNode } from 'react';
import { FiX } from 'react-icons/fi';
import { TEXT } from '../../constants/console';
import './Drawer.css';

interface DrawerProps {
  title: string;
  subtitle: string;
  onClose: () => void;
  footer: ReactNode;
  children: ReactNode;
}

export function Drawer({ title, subtitle, onClose, footer, children }: DrawerProps) {
  return (
    <div className="wl-drawer">
      <div className="wl-drawer__scrim" onClick={onClose} aria-hidden="true" />
      <aside className="wl-drawer__panel" role="dialog" aria-modal="true" aria-label={title}>
        <header className="wl-drawer__header">
          <div>
            <h2 className="wl-drawer__title">{title}</h2>
            <p className="wl-drawer__subtitle">{subtitle}</p>
          </div>
          <button
            type="button"
            className="wl-drawer__close"
            onClick={onClose}
            aria-label={TEXT.close}
          >
            <FiX />
          </button>
        </header>
        <div className="wl-drawer__body">{children}</div>
        <footer className="wl-drawer__footer">{footer}</footer>
      </aside>
    </div>
  );
}
