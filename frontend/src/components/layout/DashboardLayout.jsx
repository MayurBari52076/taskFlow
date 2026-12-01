import { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FiMenu } from 'react-icons/fi';
import Sidebar from './Sidebar.jsx';
import AppearanceMenu from './AppearanceMenu.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import '../../styles/sidebar.css';

export default function DashboardLayout({ children }) {
  const { logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [drawerOpen, setDrawerOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <div className="dashboard-layout">
      <a className="skip-link" href="#main">Skip to content</a>

      <div className="mobile-topbar">
        <button className="btn btn-sm" onClick={() => setDrawerOpen(true)} aria-label="Open menu">
          <FiMenu size={20} aria-hidden="true" />
        </button>
        <strong className="mobile-topbar__logo"><span className="mark" aria-hidden="true">TF</span>TaskFlow</strong>
        <AppearanceMenu variant="icon" />
      </div>

      {drawerOpen && <div className="sidebar-backdrop" onClick={() => setDrawerOpen(false)} />}

      <aside className={`sidebar ${drawerOpen ? 'open' : ''}`}>
        <Sidebar onLogout={handleLogout} onNavigate={() => setDrawerOpen(false)} />
      </aside>

      {/* short entry transition per page; honours the reduce-motion setting via MotionConfig */}
      <motion.main
        id="main"
        tabIndex={-1}
        className="dashboard-main"
        key={location.pathname}
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.18, ease: 'easeOut' }}
      >
        {children}
      </motion.main>
    </div>
  );
}
