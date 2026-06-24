import { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { collabService } from '../services/collabService.js';
import { useAuth } from '../context/AuthContext.jsx';
import '../styles/auth.css';

export default function AcceptInvite() {
  const { token } = useParams();
  const navigate = useNavigate();
  const { user, loading: authLoading } = useAuth();

  const [invite, setInvite] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [accepting, setAccepting] = useState(false);

  useEffect(() => {
    collabService
      .validateInvite(token)
      .then((data) => setInvite(data))
      .catch((err) => setError(err.response?.data?.message || 'Invalid or expired invitation'))
      .finally(() => setLoading(false));
  }, [token]);

  const handleAccept = async () => {
    setAccepting(true);
    try {
      const { task } = await collabService.acceptInvite(token);
      navigate(`/tasks/${task._id}`);
    } catch (err) {
      setError(err.response?.data?.message || 'Could not accept invitation');
    }
    setAccepting(false);
  };

  if (loading || authLoading) return <div className="auth-page"><div className="auth-card">Loading invitation...</div></div>;

  if (error) {
    return (
      <div className="auth-page">
        <div className="auth-card">
          <h1>Invitation issue</h1>
          <div className="auth-error">{error}</div>
        </div>
      </div>
    );
  }

  const emailMismatch = user && user.email.toLowerCase() !== invite.invitedEmail.toLowerCase();

  return (
    <div className="auth-page">
      <div className="auth-card">
        <h1>You&apos;re invited! 🎉</h1>
        <p className="subtitle">
          You&apos;ve been invited to collaborate on <strong>{invite.taskTitle}</strong> as a <strong>{invite.role}</strong>.
        </p>
        <p style={{ fontSize: '0.85rem', color: '#64748b', marginBottom: '1.25rem' }}>
          This invite was sent to <strong>{invite.invitedEmail}</strong>.
        </p>

        {!user && (
          <>
            <div className="auth-error" style={{ background: '#fffbeb', color: '#92400e', borderColor: '#fde68a' }}>
              Please log in or register using <strong>{invite.invitedEmail}</strong> to accept this invite.
            </div>
            <div style={{ display: 'flex', gap: '0.5rem', marginTop: '1rem' }}>
              <Link className="auth-submit" style={{ flex: 1, textAlign: 'center' }} to={`/login?redirect=/invite/${token}`}>
                Log In
              </Link>
              <Link
                className="auth-submit"
                style={{ flex: 1, textAlign: 'center', background: 'var(--color-secondary)' }}
                to={`/register?redirect=/invite/${token}`}
              >
                Register
              </Link>
            </div>
          </>
        )}

        {user && emailMismatch && (
          <div className="auth-error">
            You&apos;re logged in as {user.email}, but this invite was sent to {invite.invitedEmail}. Please log out and
            log in with the correct account.
          </div>
        )}

        {user && !emailMismatch && (
          <button className="auth-submit" onClick={handleAccept} disabled={accepting}>
            {accepting ? 'Accepting...' : 'Accept Invitation'}
          </button>
        )}
      </div>
    </div>
  );
}
