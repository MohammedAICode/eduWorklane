import { Outlet } from 'react-router-dom';
import { Sidebar } from '../Sidebar/Sidebar';
import { Topbar } from '../Topbar/Topbar';
import './AppShell.css';

export function AppShell() {
  return (
    <div className="wl-shell">
      <Sidebar />
      <div className="wl-shell__main">
        <Topbar />
        <main className="wl-shell__content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
