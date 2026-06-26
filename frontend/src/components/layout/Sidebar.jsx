import { NavLink } from 'react-router-dom';
import { FiHome, FiCheckSquare, FiColumns, FiUsers, FiActivity, FiSettings, FiLogOut, FiZap } from 'react-icons/fi';

const LINKS = [
  { to: '/dashboard', label: 'Dashboard', icon: FiHome },
  { to: '/my-tasks', label: 'My Tasks', icon: FiCheckSquare },
  { to: '/board', label: 'Board', icon: FiColumns },
  { to: '/collaborative-tasks', label: 'Collaborative Tasks', icon: FiUsers },
  { to: '/activity', label: 'Activity', icon: FiActivity },
  { to: '/settings', label: 'Settings', icon: FiSettings },
];

export default function Sidebar({ onLogout, onNavigate }) {
  return (
    <>
      <div className="sidebar-logo">
        <FiZap style={{ verticalAlign: '-2px', marginRight: 6 }} />
        TaskFlow
      </div>
      {LINKS.map((link) => {
        const Icon = link.icon;
        return (
          <NavLink
            key={link.to}
            to={link.to}
            className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
            onClick={onNavigate}
          >
            <Icon size={17} />
            {link.label}
          </NavLink>
        );
      })}
      <button className="sidebar-logout" onClick={onLogout}>
        <FiLogOut size={17} /> Logout
      </button>
    </>
  );
}