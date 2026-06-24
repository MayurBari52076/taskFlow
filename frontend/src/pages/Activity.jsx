import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { activityService } from '../services/activityService.js';
import '../styles/tasks.css';

function timeAgo(dateStr) {
  const diff = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return 'just now';
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  return `${days}d ago`;
}

export default function Activity() {
  const [activity, setActivity] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    activityService.getRecent().then((data) => {
      setActivity(data);
      setLoading(false);
    });
  }, []);

  return (
    <div className="tasks-page">
      <h1 style={{ marginBottom: '1.25rem' }}>Activity</h1>

      {loading && <p>Loading...</p>}
      {!loading && activity.length === 0 && (
        <p style={{ color: '#94a3b8' }}>No activity yet. Start by creating or joining a task!</p>
      )}

      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
        {activity.map((a) => (
          <div
            key={a._id}
            style={{
              background: '#fff',
              borderRadius: 10,
              boxShadow: 'var(--shadow-card)',
              padding: '0.75rem 1rem',
              display: 'flex',
              gap: '0.7rem',
              alignItems: 'center',
            }}
          >
            <img
              src={a.user?.avatar || `https://api.dicebear.com/7.x/initials/svg?seed=${a.user?.name || '?'}`}
              alt={a.user?.name}
              style={{ width: 32, height: 32, borderRadius: '50%', flexShrink: 0 }}
            />
            <div style={{ flex: 1, fontSize: '0.85rem' }}>
              <strong>{a.user?.name}</strong> {a.action}
              {a.taskTitle && (
                <>
                  {' '}
                  in <Link to={`/tasks/${a.taskId}`} style={{ color: 'var(--color-primary)' }}>{a.taskTitle}</Link>
                </>
              )}
            </div>
            <span style={{ fontSize: '0.72rem', color: '#94a3b8', whiteSpace: 'nowrap' }}>{timeAgo(a.timestamp)}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
