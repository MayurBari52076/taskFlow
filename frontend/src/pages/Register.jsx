import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import '../styles/auth.css';

export default function Register() {
  const { register, authError } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const redirectTo = searchParams.get('redirect') || '/dashboard';

  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [avatarPreview, setAvatarPreview] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleAvatarChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setAvatarPreview(URL.createObjectURL(file));
    // NOTE (Phase 6/8): actual avatar upload to Cloudinary will be wired in
    // when the file-upload pipeline exists. For now this just previews locally.
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    const result = await register(form); // avatar upload added in a later phase
    setSubmitting(false);
    if (result.success) {
      navigate(redirectTo);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <h1>Create your account</h1>
        <p className="subtitle">Start organizing and collaborating with TaskFlow</p>

        {authError && <div className="auth-error">{authError}</div>}

        <form className="auth-form" onSubmit={handleSubmit}>
          <div style={{ textAlign: 'center' }}>
            <label htmlFor="avatar" style={{ cursor: 'pointer' }}>
              <img
                src={avatarPreview || 'https://api.dicebear.com/7.x/initials/svg?seed=TF'}
                alt="Avatar preview"
                style={{ width: 64, height: 64, borderRadius: '50%', objectFit: 'cover', border: '2px solid #e2e8f0' }}
              />
              <div style={{ fontSize: '0.8rem', color: '#64748b', marginTop: 4 }}>Add profile picture</div>
            </label>
            <input id="avatar" type="file" accept="image/*" onChange={handleAvatarChange} hidden />
          </div>

          <div>
            <label htmlFor="name">Full Name</label>
            <input id="name" name="name" type="text" placeholder="Jane Doe" value={form.name} onChange={handleChange} required />
          </div>

          <div>
            <label htmlFor="email">Email</label>
            <input
              id="email"
              name="email"
              type="email"
              placeholder="you@example.com"
              value={form.email}
              onChange={handleChange}
              required
            />
          </div>

          <div>
            <label htmlFor="password">Password</label>
            <input
              id="password"
              name="password"
              type="password"
              placeholder="At least 6 characters"
              minLength={6}
              value={form.password}
              onChange={handleChange}
              required
            />
          </div>

          <button className="auth-submit" type="submit" disabled={submitting}>
            {submitting ? 'Creating account...' : 'Register'}
          </button>
        </form>

        <p className="auth-switch">
          Already have an account? <Link to="/login">Log In</Link>
        </p>
      </div>
    </div>
  );
}
