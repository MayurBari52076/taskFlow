import { useEffect, useState, useCallback } from 'react';
import { taskService } from '../services/taskService.js';
import TaskCard from '../components/tasks/TaskCard.jsx';
import SkeletonList from '../components/ui/Skeleton.jsx';
import '../styles/tasks.css';

export default function CollaborativeTasks() {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [priority, setPriority] = useState('');
  const [sort, setSort] = useState('newest');

  const fetchTasks = useCallback(async () => {
    setLoading(true);
    const params = { scope: 'collab', sort };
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

  return (
    <div className="tasks-page">
      <header className="page-head">
        <h1>Collaborative Tasks</h1>
      </header>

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
        <p className="empty">
          You&apos;re not collaborating on any tasks yet. Ask an owner to invite you!
        </p>
      ) : (
        <div className="task-list">
          {tasks.map((task) => <TaskCard key={task._id} task={task} />)}
        </div>
      )}
    </div>
  );
}
