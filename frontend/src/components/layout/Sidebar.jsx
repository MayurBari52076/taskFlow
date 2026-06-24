import { NavLink } from 'react-router-dom';

const LINKS = [
  { to: '/dashboard', label: 'Dashboard', icon: '🏠' },
  { to: '/my-tasks', label: 'My Tasks', icon: '✅' },
  { to: '/board', label: 'Board', icon: '🗂️' },
  { to: '/collaborative-tasks', label: 'Collaborative Tasks', icon: '🤝' },
  { to: '/activity', label: 'Activity', icon: '📜' },
  { to: '/settings', label: 'Settings', icon: '⚙️' },
];

export default function Sidebar({ onLogout, onNavigate }) {
  return (
    <>
      <div className="sidebar-logo">🚀 TaskFlow</div>
      {LINKS.map((link) => (
        <NavLink
          key={link.to}
          to={link.to}
          className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
          onClick={onNavigate}
        >
          <span>{link.icon}</span>
          {link.label}
        </NavLink>
      ))}
      <button className="sidebar-logout" onClick={onLogout}>
        <span>🚪</span> Logout
      </button>
    </>
  );
}
