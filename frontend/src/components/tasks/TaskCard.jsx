import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FiAlertTriangle } from 'react-icons/fi';
import ProgressBar from './ProgressBar.jsx';

const STATUS_LABELS = {
  pending: 'Pending',
  active: 'Active',
  completed: 'Completed',
};

export default function TaskCard({ task }) {
  // presentation only: flag a past due date on unfinished tasks
  const [now] = useState(() => Date.now());
  const overdue = !!task.dueDate && task.status !== 'completed' && new Date(task.dueDate).getTime() < now;

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.2 }}>
      <Link to={`/tasks/${task._id}`} className="task-card" data-status={task.status}>
        <div className="task-card__top">
          <h3>{task.title}</h3>
          <span className="tag" data-priority={task.priority}>
            {task.priority}
          </span>
        </div>

        {task.description && (
          <p className="task-card__desc">
            {task.description.length > 100 ? `${task.description.slice(0, 100)}...` : task.description}
          </p>
        )}

        <ProgressBar progress={task.progress} />

        <div className="task-card__meta">
          <span className="tag" data-status={task.status}>{STATUS_LABELS[task.status]}</span>
          {task.dueDate && (
            <span className={`task-card__due ${overdue ? 'is-overdue' : ''}`}>
              {overdue && <FiAlertTriangle size={14} aria-hidden="true" />}
              Due {new Date(task.dueDate).toLocaleDateString()}
              {overdue && <span className="sr-only"> (overdue)</span>}
            </span>
          )}
        </div>

        {task.tags?.length > 0 && (
          <div className="task-card__tags">
            {task.tags.map((tag) => (
              <span key={tag} className="tag-chip">
                #{tag}
              </span>
            ))}
          </div>
        )}
      </Link>
    </motion.div>
  );
}
