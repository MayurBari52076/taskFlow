import { FaGithub, FaLinkedin, FaInstagram } from 'react-icons/fa';
import { FiMail } from 'react-icons/fi';
import { SITE, SOCIAL_LINKS } from '../../config/site.js';

const ICONS = {
  github: FaGithub,
  linkedin: FaLinkedin,
  instagram: FaInstagram,
  email: FiMail,
};

export default function Footer() {
  return (
    <footer id="contact" className="site-footer">
      <div className="site-footer__word" aria-hidden="true">{SITE.name}</div>
      <div className="site-footer__row">
        <div>
          <div className="site-footer__name">{SITE.name}</div>
          <p className="site-footer__tag">{SITE.tagline}</p>
        </div>

        <div className="site-footer__social">
          {Object.entries(SOCIAL_LINKS).map(([key, url]) => {
            const Icon = ICONS[key];
            return (
              <a
                key={key}
                href={url}
                target={key === 'email' ? undefined : '_blank'}
                rel="noopener noreferrer"
                aria-label={key}
              >
                <Icon size={20} />
              </a>
            );
          })}
        </div>
      </div>

      <p className="site-footer__copy">
        © {new Date().getFullYear()} {SITE.name}. All rights reserved.
      </p>
    </footer>
  );
}
