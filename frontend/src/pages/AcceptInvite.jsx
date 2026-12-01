import { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { FiCheckCircle } from 'react-icons/fi';
import { collabService } from '../services/collabService.js';
import { useAuth } from '../context/AuthContext.jsx';
import AuthShell from '../components/layout/AuthShell.jsx';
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

  if (loading || authLoading) return <AuthShell><div className="auth-card">Loading invitation...</div></AuthShell>;

  if (error) {
    return (
      <AuthShell>
        <div className="auth-card">
          <h1>Invitation issue</h1>
          <div className="auth-error" role="alert">{error}</div>
        </div>
      </AuthShell>
    );
  }

  const emailMismatch = user && user.email.toLowerCase() !== invite.invitedEmail.toLowerCase();

  return (
    <AuthShell>
      <div className="auth-card">
        <h1 className="auth-invited">
          You&apos;re invited! <FiCheckCircle className="auth-invited__icon" aria-hidden="true" />
        </h1>
        <p className="subtitle">
          You&apos;ve been invited to collaborate on <strong>{invite.taskTitle}</strong> as a <strong>{invite.role}</strong>.
        </p>
        <p className="auth-note">
          This invite was sent to <strong>{invite.invitedEmail}</strong>.
        </p>

        {!user && (
          <>
            <div className="auth-error auth-warn">
              Please log in or register using <strong>{invite.invitedEmail}</strong> to accept this invite.
            </div>
            <div className="auth-actions">
              <Link className="auth-submit" to={`/login?redirect=/invite/${token}`}>
                Log In
              </Link>
              <Link
                className="auth-submit auth-submit--alt"
                to={`/register?redirect=/invite/${token}`}
              >
                Register
              </Link>
            </div>
          </>
        )}

        {user && emailMismatch && (
          <div className="auth-error" role="alert">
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
    </AuthShell>
  );
}
