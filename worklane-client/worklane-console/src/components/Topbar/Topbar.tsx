import { useLocation } from 'react-router-dom';
import { NAV_ITEMS } from '../../constants/console';
import { ThemeToggle } from '../ThemeToggle/ThemeToggle';
import './Topbar.css';

export function Topbar() {
  const { pathname } = useLocation();
  const page = NAV_ITEMS.find((item) => pathname.startsWith(item.path))?.label;

  return (
    <header className="wl-topbar">
      <p className="wl-topbar__crumbs">
        Console
        {page && (
          <>
            <span className="wl-topbar__sep">/</span>
            <span className="wl-topbar__page">{page}</span>
          </>
        )}
      </p>
      <ThemeToggle />
    </header>
  );
}
