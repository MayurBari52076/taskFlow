import { useState } from 'react';
import { FiAward, FiInfo } from 'react-icons/fi';
import { collabService } from '../../services/collabService.js';

export default function CollaboratorsPanel({ task, isOwner, onTaskUpdate }) {
  const [emails, setEmails] = useState('');
  const [role, setRole] = useState('collaborator');
  const [sending, setSending] = useState(false);
  const [feedback, setFeedback] = useState(null);

  const handleInvite = async (e) => {
    e.preventDefault();
    const emailList = emails
      .split(',')
      .map((e) => e.trim())
      .filter(Boolean);
    if (emailList.length === 0) return;

    setSending(true);
    setFeedback(null);
    try {
      const { results } = await collabService.sendInvite(task._id, emailList, role);
      setFeedback(results);
      setEmails('');
    } catch (err) {
      setFeedback([{ email: 'error', status: err.response?.data?.message || 'Failed to send invites' }]);
    }
    setSending(false);
  };

  const handleRemove = async (userId) => {
    if (!window.confirm('Remove this collaborator from the task?')) return;
    const { task: updatedTask } = await collabService.removeMember(task._id, userId);
    onTaskUpdate(updatedTask);
  };

  return (
    <div className="task-form-card">
      <h3 style={{ fontSize: '0.95rem', marginBottom: '0.75rem' }}>Collaborators</h3>

      <ul style={{ listStyle: 'none', marginBottom: isOwner ? '1rem' : 0 }}>
        <li style={{ fontSize: '0.85rem', padding: '0.3rem 0', color: '#64748b', display: 'flex', alignItems: 'center', gap: 6 }}>
          <FiAward size={14} style={{ color: 'var(--color-warning)' }} />
          {task.owner?.name} <span style={{ color: '#94a3b8' }}>(Owner)</span>
        </li>
        {task.collaborators?.map((c) => (
          <li
            key={c.user._id}
            style={{
              fontSize: '0.85rem',
              padding: '0.3rem 0',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
            }}
          >
            <span>
              {c.user.name} <span style={{ color: '#94a3b8' }}>({c.role})</span>
            </span>
            {isOwner && (
              <button
                onClick={() => handleRemove(c.user._id)}
                style={{ background: 'none', border: 'none', color: 'var(--color-danger)', fontSize: '0.78rem' }}
              >
                Remove
              </button>
            )}
          </li>
        ))}
      </ul>

      {isOwner && (
        <form onSubmit={handleInvite}>
          <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '0.5rem', flexWrap: 'wrap' }}>
            <input
              type="text"
              placeholder="email1@x.com, email2@x.com"
              value={emails}
              onChange={(e) => setEmails(e.target.value)}
              style={{
                flex: 1,
                minWidth: 180,
                padding: '0.5rem 0.7rem',
                border: '1px solid #e2e8f0',
                borderRadius: 8,
                fontSize: '0.85rem',
              }}
            />
            <select
              value={role}
              onChange={(e) => setRole(e.target.value)}
              style={{ padding: '0.5rem 0.7rem', border: '1px solid #e2e8f0', borderRadius: 8, fontSize: '0.85rem' }}
            >
              <option value="collaborator">Collaborator</option>
              <option value="viewer">Viewer</option>
            </select>
            <button
              type="submit"
              disabled={sending}
              style={{
                background: 'var(--color-primary)',
                color: '#fff',
                border: 'none',
                borderRadius: 8,
                padding: '0.5rem 1rem',
                fontSize: '0.85rem',
                fontWeight: 600,
              }}
            >
              {sending ? 'Sending...' : 'Invite'}
            </button>
          </div>

          {feedback && (
            <ul style={{ listStyle: 'none', fontSize: '0.78rem' }}>
              {feedback.map((r, i) => (
                <li key={i} style={{ color: r.status?.includes('invited') ? 'var(--color-success)' : '#64748b', marginBottom: '0.4rem' }}>
                  <div>{r.email}: {r.status}</div>
                  {r.inviteLink && (
                    <div style={{ marginTop: '0.2rem' }}>
                      <input
                        readOnly
                        value={r.inviteLink}
                        onClick={(e) => e.target.select()}
                        style={{
                          width: '100%',
                          fontSize: '0.72rem',
                          padding: '0.3rem 0.5rem',
                          border: '1px solid var(--color-border)',
                          borderRadius: 6,
                          background: 'var(--color-bg)',
                          color: 'var(--color-text)',
                        }}
                      />
                      <span style={{ color: 'var(--color-text-muted)', display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                        <FiInfo size={12} /> click to select, copy this link and open it (e.g. in another browser/incognito window) to test accepting the invite
                      </span>
                    </div>
                  )}
                </li>
              ))}
            </ul>
          )}
        </form>
      )}
    </div>
  );
}