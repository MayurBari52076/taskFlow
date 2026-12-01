import { Link } from 'react-router-dom';
import AppearanceMenu from './AppearanceMenu.jsx';
import { SITE } from '../../config/site.js';
import '../../styles/auth.css';

// Visual wrapper for login / register / invite pages: editorial brand column + form column.
export default function AuthShell({ children }) {
  return (
    <div className="auth-page">
      <aside className="auth-brand">
        <Link to="/" className="auth-logo"><span className="mark">TF</span>{SITE.name}</Link>
        <div>
          <p className="eyebrow">{SITE.name}</p>
          <p className="auth-big">{SITE.tagline}</p>
        </div>
      </aside>
      <main className="auth-main">
        <div className="auth-top"><AppearanceMenu variant="icon" /></div>
        {children}
      </main>
    </div>
  );
}
