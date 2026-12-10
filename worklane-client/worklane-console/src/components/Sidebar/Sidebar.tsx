import { FiLogOut } from 'react-icons/fi';
import { NavLink } from 'react-router-dom';
import { NAV_ITEMS, TEXT } from '../../constants/console';
import { useAuth } from '../../hooks/useAuth';
import { getInitials } from '../../utils/format';
import { hasPermission } from '../../utils/permissions';
import { Logo } from '../Logo/Logo';
import './Sidebar.css';

export function Sidebar() {
  const { user, logout } = useAuth();
  const name = user?.fullName || user?.username || '';

  return (
    <aside className="wl-sidebar">
      <div className="wl-sidebar__brand">
        <Logo size="sm" withName />
        <span className="wl-sidebar__tag">{TEXT.consoleTag}</span>
      </div>
      <nav className="wl-sidebar__nav" aria-label="Main">
        <p className="wl-sidebar__caption">{TEXT.manage}</p>
        {NAV_ITEMS.filter((item) => hasPermission(user, item.permission)).map((item) => (
          <NavLink key={item.path} to={item.path} className="wl-sidebar__link">
            <item.icon aria-hidden="true" />
            {item.label}
          </NavLink>
        ))}
      </nav>
      <div className="wl-sidebar__profile">
        <span className="wl-sidebar__avatar">{getInitials(name)}</span>
        <div className="wl-sidebar__who">
          <p className="wl-sidebar__name">{name}</p>
          <p className="wl-sidebar__role">{user?.role === 'SUPER' ? 'Super admin' : 'Owner'}</p>
        </div>
        <button
          type="button"
          className="wl-sidebar__logout"
          onClick={logout}
          aria-label={TEXT.signOut}
        >
          <FiLogOut />
        </button>
      </div>
    </aside>
  );
}
