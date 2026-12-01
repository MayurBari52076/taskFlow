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
    <div className="subtasks">
      <h3 className="section-title">Subtasks</h3>

      {subtasks.length === 0 && <p className="empty">No subtasks yet.</p>}

      <ul className="subtask-list">
        {subtasks.map((sub) => (
          <li key={sub._id} className="subtask" data-done={sub.completed}>
            <input type="checkbox" checked={sub.completed} disabled={!canEdit} onChange={() => handleToggle(sub)} aria-label={sub.title} />
            <span className="subtask__title">{sub.title}</span>
            {canEdit && (
              <button type="button" onClick={() => handleDelete(sub)} className="btn btn-ghost btn-sm is-danger">
                Remove
              </button>
            )}
          </li>
        ))}
      </ul>

      {canEdit && (
        <form onSubmit={handleAdd} className="subtask-form">
          <input
            type="text"
            placeholder="Add a subtask..."
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
            aria-label="New subtask title"
          />
          <button type="submit" disabled={submitting} className="btn btn-primary">
            Add
          </button>
        </form>
      )}
    </div>
  );
}
