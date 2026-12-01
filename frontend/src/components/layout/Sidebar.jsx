import { NavLink } from 'react-router-dom';
import { FiHome, FiCheckSquare, FiColumns, FiUsers, FiActivity, FiSettings, FiLogOut } from 'react-icons/fi';
import { useAuth } from '../../context/AuthContext.jsx';
import AppearanceMenu from './AppearanceMenu.jsx';

const LINKS = [
  { to: '/dashboard', label: 'Dashboard', icon: FiHome },
  { to: '/my-tasks', label: 'My Tasks', icon: FiCheckSquare },
  { to: '/board', label: 'Board', icon: FiColumns },
  { to: '/collaborative-tasks', label: 'Collaborative Tasks', icon: FiUsers },
  { to: '/activity', label: 'Activity', icon: FiActivity },
  { to: '/settings', label: 'Settings', icon: FiSettings },
];

export default function Sidebar({ onLogout, onNavigate }) {
  const { user } = useAuth();

  return (
    <>
      <div className="sidebar-logo">
        <span className="mark" aria-hidden="true">TF</span>
        <span className="sidebar-logo__word">TaskFlow</span>
      </div>

      <nav className="sidebar-nav" aria-label="Main">
        {LINKS.map((link, i) => {
          const Icon = link.icon;
          return (
            <NavLink
              key={link.to}
              to={link.to}
              className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
              onClick={onNavigate}
            >
              <span className="sidebar-link__idx" aria-hidden="true">{String(i + 1).padStart(2, '0')}</span>
              <Icon size={18} aria-hidden="true" />
              <span className="sidebar-link__label">{link.label}</span>
            </NavLink>
          );
        })}
      </nav>

      <div className="sidebar-foot">
        <AppearanceMenu variant="rail" />
        {user && (
          <div className="sidebar-user">
            <img
              src={user.avatar || `https://api.dicebear.com/7.x/initials/svg?seed=${user.name}`}
              alt=""
              className="sq-avatar"
            />
            <div className="sidebar-user__text">
              <strong>{user.name}</strong>
              <span>{user.email}</span>
            </div>
          </div>
        )}
        <button className="sidebar-logout" onClick={onLogout}>
          <FiLogOut size={18} aria-hidden="true" /> Logout
        </button>
      </div>
    </>
  );
}
