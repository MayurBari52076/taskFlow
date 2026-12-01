import { useState } from 'react';
import { FiInfo } from 'react-icons/fi';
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
    <div className="task-form-card collab">
      <h3 className="section-title">Collaborators</h3>

      <ul className="collab-list">
        <li className="collab-row">
          <span className="collab-name">{task.owner?.name}</span>
          <span className="tag" data-role="owner">Owner</span>
        </li>
        {task.collaborators?.map((c) => (
          <li key={c.user._id} className="collab-row">
            <span className="collab-name">{c.user.name}</span>
            <span className="collab-row__end">
              <span className="tag" data-role={c.role}>{c.role}</span>
              {isOwner && (
                <button type="button" onClick={() => handleRemove(c.user._id)} className="btn btn-ghost btn-sm is-danger">
                  Remove
                </button>
              )}
            </span>
          </li>
        ))}
      </ul>

      {isOwner && (
        <form onSubmit={handleInvite} className="invite-form">
          <div className="invite-form__row">
            <input
              type="text"
              placeholder="email1@x.com, email2@x.com"
              value={emails}
              onChange={(e) => setEmails(e.target.value)}
              aria-label="Invite by email"
            />
            <select value={role} onChange={(e) => setRole(e.target.value)} aria-label="Invite role">
              <option value="collaborator">Collaborator</option>
              <option value="viewer">Viewer</option>
            </select>
            <button type="submit" disabled={sending} className="btn btn-primary">
              {sending ? 'Sending...' : 'Invite'}
            </button>
          </div>

          {feedback && (
            <ul className="invite-feedback">
              {feedback.map((r, i) => (
                <li key={i} className={r.status?.includes('invited') ? 'is-ok' : ''}>
                  <div>{r.email}: {r.status}</div>
                  {r.inviteLink && (
                    <div className="invite-link">
                      <input readOnly value={r.inviteLink} onClick={(e) => e.target.select()} aria-label="Invite link" />
                      <span className="invite-link__hint">
                        <FiInfo size={12} aria-hidden="true" /> click to select, copy this link and open it (e.g. in another browser/incognito window) to test accepting the invite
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
