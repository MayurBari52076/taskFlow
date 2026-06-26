import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { FiMenu, FiZap } from 'react-icons/fi';
import Sidebar from './Sidebar.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import '../../styles/sidebar.css';

export default function DashboardLayout({ children }) {
  const { logout } = useAuth();
  const navigate = useNavigate();
  const [drawerOpen, setDrawerOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <div className="dashboard-layout">
      <div className="mobile-topbar">
        <button onClick={() => setDrawerOpen(true)} aria-label="Open menu">
          <FiMenu size={22} />
        </button>
        <strong style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <FiZap /> TaskFlow
        </strong>
        <span style={{ width: 24 }} />
      </div>

      {drawerOpen && <div className="sidebar-backdrop" onClick={() => setDrawerOpen(false)} />}

      <aside className={`sidebar ${drawerOpen ? 'open' : ''}`}>
        <Sidebar onLogout={handleLogout} onNavigate={() => setDrawerOpen(false)} />
      </aside>

      <main className="dashboard-main">{children}</main>
    </div>
  );
}