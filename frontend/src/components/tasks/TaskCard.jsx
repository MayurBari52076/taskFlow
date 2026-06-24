import { Link } from 'react-router-dom';
import ProgressBar from './ProgressBar.jsx';

const PRIORITY_COLORS = {
  low: '#10b981',
  medium: '#f59e0b',
  high: '#ef4444',
};

const STATUS_LABELS = {
  pending: 'Pending',
  active: 'Active',
  completed: 'Completed',
};

export default function TaskCard({ task }) {
  return (
    <Link
      to={`/tasks/${task._id}`}
      style={{
        display: 'block',
        background: '#fff',
        borderRadius: 'var(--radius-md)',
        boxShadow: 'var(--shadow-card)',
        padding: '1.1rem 1.25rem',
        marginBottom: '0.9rem',
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <h3 style={{ fontSize: '1rem', color: 'var(--color-dark)' }}>{task.title}</h3>
        <span
          style={{
            fontSize: '0.7rem',
            fontWeight: 600,
            color: '#fff',
            background: PRIORITY_COLORS[task.priority] || '#94a3b8',
            padding: '0.2rem 0.55rem',
            borderRadius: 12,
            textTransform: 'uppercase',
            whiteSpace: 'nowrap',
            marginLeft: '0.75rem',
          }}
        >
          {task.priority}
        </span>
      </div>

      {task.description && (
        <p style={{ fontSize: '0.85rem', color: '#64748b', margin: '0.4rem 0 0.75rem' }}>
          {task.description.length > 100 ? `${task.description.slice(0, 100)}...` : task.description}
        </p>
      )}

      <ProgressBar progress={task.progress} />

      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          marginTop: '0.75rem',
          fontSize: '0.75rem',
          color: '#94a3b8',
        }}
      >
        <span>{STATUS_LABELS[task.status]}</span>
        {task.dueDate && <span>Due {new Date(task.dueDate).toLocaleDateString()}</span>}
      </div>

      {task.tags?.length > 0 && (
        <div style={{ marginTop: '0.5rem', display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
          {task.tags.map((tag) => (
            <span
              key={tag}
              style={{
                fontSize: '0.7rem',
                background: '#eef2ff',
                color: 'var(--color-primary)',
                padding: '0.15rem 0.5rem',
                borderRadius: 10,
              }}
            >
              #{tag}
            </span>
          ))}
        </div>
      )}
    </Link>
  );
}
