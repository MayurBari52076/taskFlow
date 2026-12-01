import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { activityService } from '../services/activityService.js';
import SkeletonList from '../components/ui/Skeleton.jsx';
import '../styles/tasks.css';
import '../styles/activity.css';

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
      <header className="page-head">
        <h1>Activity</h1>
      </header>

      {loading && <SkeletonList label="Loading..." />}
      {!loading && activity.length === 0 && (
        <p className="empty">No activity yet. Start by creating or joining a task!</p>
      )}

      <ol className="timeline">
        {activity.map((a) => (
          <li key={a._id} className="tl-item">
            <span className="tl-node" aria-hidden="true" />
            <div className="tl-card">
              <img
                src={a.user?.avatar || `https://api.dicebear.com/7.x/initials/svg?seed=${a.user?.name || '?'}`}
                alt={a.user?.name}
                className="sq-avatar tl-avatar"
              />
              <div className="tl-text">
                <strong>{a.user?.name}</strong> {a.action}
                {a.taskTitle && (
                  <>
                    {' '}
                    in <Link to={`/tasks/${a.taskId}`} className="tl-link">{a.taskTitle}</Link>
                  </>
                )}
              </div>
              <span className="tl-time">{timeAgo(a.timestamp)}</span>
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}
