import { useState } from 'react';
import { taskService } from '../../services/taskService.js';

export default function SubtaskList({ taskId, subtasks, onChange, canEdit = true }) {
  const [newTitle, setNewTitle] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleAdd = async (e) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    setSubmitting(true);
    const { subtask, task } = await taskService.addSubtask(taskId, newTitle.trim());
    setNewTitle('');
    setSubmitting(false);
    onChange({ subtasks: [...subtasks, subtask], task });
  };

  const handleToggle = async (sub) => {
    const { task } = await taskService.toggleSubtask(sub._id, !sub.completed);
    const updated = subtasks.map((s) => (s._id === sub._id ? { ...s, completed: !sub.completed } : s));
    onChange({ subtasks: updated, task });
  };

  const handleDelete = async (sub) => {
    const { task } = await taskService.deleteSubtask(sub._id);
    const updated = subtasks.filter((s) => s._id !== sub._id);
    onChange({ subtasks: updated, task });
  };

  return (
    <div>
      <h3 style={{ fontSize: '0.95rem', marginBottom: '0.6rem' }}>Subtasks</h3>

      {subtasks.length === 0 && <p style={{ color: '#94a3b8', fontSize: '0.85rem' }}>No subtasks yet.</p>}

      <ul style={{ listStyle: 'none' }}>
        {subtasks.map((sub) => (
          <li
            key={sub._id}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.6rem',
              padding: '0.4rem 0',
              borderBottom: '1px solid #f1f5f9',
            }}
          >
            <input type="checkbox" checked={sub.completed} disabled={!canEdit} onChange={() => handleToggle(sub)} />
            <span
              style={{
                flex: 1,
                fontSize: '0.9rem',
                textDecoration: sub.completed ? 'line-through' : 'none',
                color: sub.completed ? '#94a3b8' : 'var(--color-dark)',
              }}
            >
              {sub.title}
            </span>
            {canEdit && (
              <button
                onClick={() => handleDelete(sub)}
                style={{ background: 'none', border: 'none', color: 'var(--color-danger)', fontSize: '0.8rem' }}
              >
                Remove
              </button>
            )}
          </li>
        ))}
      </ul>

      {canEdit && (
        <form onSubmit={handleAdd} style={{ display: 'flex', gap: '0.5rem', marginTop: '0.75rem' }}>
          <input
            type="text"
            placeholder="Add a subtask..."
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
            style={{
              flex: 1,
              padding: '0.5rem 0.7rem',
              border: '1px solid #e2e8f0',
              borderRadius: 8,
              fontSize: '0.85rem',
            }}
          />
          <button
            type="submit"
            disabled={submitting}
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
            Add
          </button>
        </form>
      )}
    </div>
  );
}
