import { useEffect, useState } from 'react';
import { FiDownload } from 'react-icons/fi';
import { taskService } from '../services/taskService.js';
import TaskBoard from '../components/tasks/TaskBoard.jsx';
import { exportTasksToCSV } from '../utils/exportCsv.js';
import '../styles/tasks.css';
import '../styles/board.css';

export default function Board() {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    taskService.getTasks({ sort: 'newest' }).then((data) => {
      setTasks(data);
      setLoading(false);
    });
  }, []);

  return (
    <div className="board-page">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
        <h1>Board</h1>
        <button className="btn-primary" onClick={() => exportTasksToCSV(tasks, 'taskflow-board.csv')} style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
          <FiDownload size={15} /> Export CSV
        </button>
      </div>
      <p style={{ color: 'var(--color-text-secondary)', marginBottom: '1.25rem', fontSize: '0.85rem' }}>
        Drag cards between columns to update status.
      </p>

      {loading ? <p>Loading...</p> : <TaskBoard tasks={tasks} onTasksChange={setTasks} />}
    </div>
  );
}
