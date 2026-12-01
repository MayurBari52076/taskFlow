import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FiMenu, FiX } from 'react-icons/fi';
import { useAuth } from '../../context/AuthContext.jsx';
import { SITE } from '../../config/site.js';
import AppearanceMenu from './AppearanceMenu.jsx';
import '../../styles/navbar.css';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const navLinks = (
    <>
      <a href="/#home">Home</a>
      <a href="/#features">Features</a>
      <a href="/#about">About</a>
      <a href="/#contact">Contact</a>
    </>
  );

  return (
    <nav className="navbar" aria-label="Site">
      <Link to="/" className="navbar-logo">
        <span className="mark">TF</span>
        {SITE.name}
      </Link>

      <div className="navbar-links">{navLinks}</div>

      <div className="navbar-actions">
        <AppearanceMenu variant="icon" />
        {user ? (
          <div className="navbar-profile">
            <img
              src={user.avatar || `https://api.dicebear.com/7.x/initials/svg?seed=${user.name}`}
              alt={user.name}
              onClick={() => navigate('/dashboard')}
            />
            <div className="navbar-profile-name">
              {user.name}
              <button className="navbar-logout" onClick={handleLogout}>
                Logout
              </button>
            </div>
          </div>
        ) : (
          <>
            <Link to="/login" className="navbar-btn-login">
              Login
            </Link>
            <Link to="/register" className="navbar-btn-register">
              Register
            </Link>
          </>
        )}

        <button className="navbar-hamburger" onClick={() => setMobileOpen((o) => !o)} aria-label="Menu">
          {mobileOpen ? <FiX size={22} /> : <FiMenu size={22} />}
        </button>
      </div>

      {mobileOpen && <div className="navbar-mobile-menu">{navLinks}</div>}
    </nav>
  );
}
