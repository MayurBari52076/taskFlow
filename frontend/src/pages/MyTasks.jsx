import { useEffect, useState, useCallback } from 'react';
import { FiDownload } from 'react-icons/fi';
import { taskService } from '../services/taskService.js';
import TaskCard from '../components/tasks/TaskCard.jsx';
import SkeletonList from '../components/ui/Skeleton.jsx';
import { exportTasksToCSV } from '../utils/exportCsv.js';
import '../styles/tasks.css';

export default function MyTasks() {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);

  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [priority, setPriority] = useState('');
  const [sort, setSort] = useState('newest');

  const [form, setForm] = useState({ title: '', description: '', priority: 'medium', dueDate: '', tags: '' });

  const fetchTasks = useCallback(async () => {
    setLoading(true);
    const params = { scope: 'mine', sort };
    if (search) params.search = search;
    if (status) params.status = status;
    if (priority) params.priority = priority;
    const data = await taskService.getTasks(params);
    setTasks(data);
    setLoading(false);
  }, [search, status, priority, sort]);

  useEffect(() => {
    fetchTasks();
  }, [fetchTasks]);

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!form.title.trim()) return;
    const payload = {
      ...form,
      tags: form.tags ? form.tags.split(',').map((t) => t.trim()).filter(Boolean) : [],
    };
    await taskService.createTask(payload);
    setForm({ title: '', description: '', priority: 'medium', dueDate: '', tags: '' });
    setShowForm(false);
    fetchTasks();
  };

  return (
    <div className="tasks-page">
      <header className="page-head">
        <h1>My Tasks</h1>
        <div className="page-head__actions">
          <button onClick={() => exportTasksToCSV(tasks, 'my-tasks.csv')} className="btn">
            <FiDownload size={15} aria-hidden="true" /> Export CSV
          </button>
          <button className="btn-primary" onClick={() => setShowForm((s) => !s)}>
            {showForm ? 'Cancel' : '+ New Task'}
          </button>
        </div>
      </header>

      {showForm && (
        <form className="task-form-card" onSubmit={handleCreate} aria-label="New task">
          <div className="row">
            <input
              placeholder="Task title"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              required
            />
          </div>
          <div className="row">
            <textarea
              placeholder="Description (optional)"
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
            />
          </div>
          <div className="row">
            <select value={form.priority} onChange={(e) => setForm({ ...form, priority: e.target.value })} aria-label="Priority">
              <option value="low">Low priority</option>
              <option value="medium">Medium priority</option>
              <option value="high">High priority</option>
            </select>
            <input type="date" value={form.dueDate} onChange={(e) => setForm({ ...form, dueDate: e.target.value })} />
            <input
              placeholder="Tags (comma separated)"
              value={form.tags}
              onChange={(e) => setForm({ ...form, tags: e.target.value })}
            />
          </div>
          <button className="btn-primary" type="submit">
            Create Task
          </button>
        </form>
      )}

      <div className="tasks-toolbar">
        <input placeholder="Search tasks..." aria-label="Search tasks" value={search} onChange={(e) => setSearch(e.target.value)} />
        <select value={status} onChange={(e) => setStatus(e.target.value)} aria-label="Filter by status">
          <option value="">All statuses</option>
          <option value="pending">Pending</option>
          <option value="active">Active</option>
          <option value="completed">Completed</option>
        </select>
        <select value={priority} onChange={(e) => setPriority(e.target.value)} aria-label="Filter by priority">
          <option value="">All priorities</option>
          <option value="low">Low</option>
          <option value="medium">Medium</option>
          <option value="high">High</option>
        </select>
        <select value={sort} onChange={(e) => setSort(e.target.value)} aria-label="Sort tasks">
          <option value="newest">Newest</option>
          <option value="oldest">Oldest</option>
          <option value="due">Due Date</option>
          <option value="alphabetical">Alphabetical</option>
        </select>
      </div>

      {loading ? (
        <SkeletonList label="Loading tasks..." />
      ) : tasks.length === 0 ? (
        <p className="empty">No tasks found. Create your first one above!</p>
      ) : (
        <div className="task-list">
          {tasks.map((task) => <TaskCard key={task._id} task={task} />)}
        </div>
      )}
    </div>
  );
}
