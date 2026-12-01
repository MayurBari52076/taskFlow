import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import {
  FiCheckSquare, FiLayers, FiUsers, FiFolder, FiMessageCircle,
  FiActivity, FiSearch, FiBarChart2, FiEdit3, FiZap,
} from 'react-icons/fi';
import { useAuth } from '../context/AuthContext.jsx';
import Navbar from '../components/layout/Navbar.jsx';
import Footer from '../components/layout/Footer.jsx';
import '../styles/landing.css';

const FEATURES = [
  { icon: FiCheckSquare, title: 'Task Management', desc: 'Create, edit, and track tasks with priorities and due dates.' },
  { icon: FiLayers, title: 'Subtasks', desc: 'Break tasks down and watch progress update automatically.' },
  { icon: FiUsers, title: 'Team Collaboration', desc: 'Invite collaborators with role-based access control.' },
  { icon: FiFolder, title: 'File Sharing', desc: 'Upload docs, code, and images right inside each task.' },
  { icon: FiMessageCircle, title: 'Real-time Chat', desc: 'WhatsApp-style chat scoped to every collaborative task.' },
  { icon: FiActivity, title: 'Activity Tracking', desc: 'A full timeline of everything that happens on a task.' },
  { icon: FiSearch, title: 'Smart Search', desc: 'Search, filter, and sort tasks across your workspace.' },
  { icon: FiBarChart2, title: 'Progress Tracking', desc: 'Visual progress bars and an analytics dashboard.' },
];

const TEAM_AVATARS = ['Alex', 'Sam', 'Jordan', 'Mira'].map(
  (seed) => `https://api.dicebear.com/7.x/initials/svg?seed=${seed}`
);

export default function Landing() {
  const { user } = useAuth();

  return (
    <div id="home">
      <Navbar />

      {/* --- Hero --- */}
      <section className="landing-hero">
        <div className="landing-hero-inner">
          <div>
            <motion.h1 initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
              Manage Tasks.
              <span>Collaborate Seamlessly.</span>
              Achieve More Together.
            </motion.h1>
            <motion.p
              className="lead"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.1 }}
            >
              TaskFlow brings task management, real-time chat, and file sharing into one clean workspace for you and
              your team.
            </motion.p>
            <motion.div
              className="landing-hero-actions"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.2 }}
            >
              <Link to={user ? '/dashboard' : '/register'} className="hero-btn-primary">
                Get Started
              </Link>
              <a href="#features" className="hero-btn-secondary">
                Learn More
              </a>
            </motion.div>
          </div>

          <div className="hero-visual">
            <motion.div
              className="floating-card"
              style={{ top: 10, left: 10 }}
              animate={{ y: [0, -10, 0] }}
              transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
            >
              <div className="title">
                <FiEdit3 size={14} /> Design Landing Page
              </div>
              <div className="bar-track">
                <div className="bar-fill" style={{ width: '70%' }} />
              </div>
              <div className="avatars">
                {TEAM_AVATARS.slice(0, 3).map((src) => (
                  <img key={src} src={src} alt="" />
                ))}
              </div>
            </motion.div>

            <motion.div
              className="floating-card"
              style={{ top: 130, left: 90 }}
              animate={{ y: [0, 12, 0] }}
              transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut', delay: 0.5 }}
            >
              <div className="title">
                <FiZap size={14} /> Launch v2.0
              </div>
              <div className="bar-track">
                <div className="bar-fill" data-tone="warn" style={{ width: '45%' }} />
              </div>
              <div className="avatars">
                {TEAM_AVATARS.slice(1, 4).map((src) => (
                  <img key={src} src={src} alt="" />
                ))}
              </div>
            </motion.div>

            <motion.div
              className="floating-card"
              style={{ top: 230, left: 0 }}
              animate={{ y: [0, -8, 0] }}
              transition={{ duration: 4.5, repeat: Infinity, ease: 'easeInOut', delay: 1 }}
            >
              <div className="title">
                <FiCheckSquare size={14} /> Write Documentation
              </div>
              <div className="bar-track">
                <div className="bar-fill" style={{ width: '100%' }} />
              </div>
              <div className="avatars">
                {TEAM_AVATARS.slice(0, 2).map((src) => (
                  <img key={src} src={src} alt="" />
                ))}
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* --- Features --- */}
      <section className="landing-section" id="features">
        <p className="eyebrow">01 / Features</p>
        <h2>Everything your team needs</h2>
        <p className="section-sub">One workspace for tasks, files, chat, and progress.</p>
        <div className="features-grid">
          {FEATURES.map((f, i) => (
            <motion.div
              key={f.title}
              className="feature-card"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, delay: i * 0.05 }}
            >
              <div className="feature-top">
                <div className="icon">
                  <f.icon size={26} aria-hidden="true" />
                </div>
                <span className="feature-idx" aria-hidden="true">{String(i + 1).padStart(2, '0')}</span>
              </div>
              <h4>{f.title}</h4>
              <p>{f.desc}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* --- About --- */}
      <section className="landing-section about-section" id="about">
        <p className="eyebrow">02 / About</p>
        <h2>Why teams choose TaskFlow</h2>
        <p className="section-sub">
          Built for teams who are tired of switching between five different apps just to finish one project.
        </p>
        <div className="about-grid">
          <div>
            <div className="stat-number">100%</div>
            <div className="stat-label">Real-time sync across devices</div>
          </div>
          <div>
            <div className="stat-number">Secure</div>
            <div className="stat-label">Role-based access on every task</div>
          </div>
          <div>
            <div className="stat-number">All-in-one</div>
            <div className="stat-label">Tasks, chat, and files in one place</div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
