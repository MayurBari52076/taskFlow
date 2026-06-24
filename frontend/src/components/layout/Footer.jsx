import { SITE, SOCIAL_LINKS } from '../../config/site.js';

const ICONS = {
  github: '🐙',
  linkedin: '💼',
  instagram: '📷',
  email: '✉️',
};

export default function Footer() {
  return (
    <footer
      id="contact"
      style={{
        background: 'var(--color-dark)',
        color: '#cbd5e1',
        padding: '2.5rem 1.5rem',
        textAlign: 'center',
      }}
    >
      <div style={{ fontFamily: 'var(--font-heading)', fontWeight: 700, color: '#fff', marginBottom: '0.5rem' }}>
        {SITE.name}
      </div>
      <p style={{ fontSize: '0.85rem', marginBottom: '1.25rem', color: '#94a3b8' }}>{SITE.tagline}</p>

      <div style={{ display: 'flex', justifyContent: 'center', gap: '1.25rem', marginBottom: '1.5rem' }}>
        {Object.entries(SOCIAL_LINKS).map(([key, url]) => (
          <a
            key={key}
            href={url}
            target={key === 'email' ? undefined : '_blank'}
            rel="noopener noreferrer"
            style={{ fontSize: '1.3rem' }}
            aria-label={key}
          >
            {ICONS[key]}
          </a>
        ))}
      </div>

      <p style={{ fontSize: '0.75rem', color: '#64748b' }}>
        © {new Date().getFullYear()} {SITE.name}. All rights reserved.
      </p>
    </footer>
  );
}
