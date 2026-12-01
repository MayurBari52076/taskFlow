import { useEffect, useState } from 'react';
import { FiDownload } from 'react-icons/fi';
import { taskService } from '../services/taskService.js';
import TaskBoard from '../components/tasks/TaskBoard.jsx';
import SkeletonList from '../components/ui/Skeleton.jsx';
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
      <header className="page-head">
        <div>
          <h1>Board</h1>
          <p className="page-sub">Drag cards between columns to update status.</p>
        </div>
        <div className="page-head__actions">
          <button className="btn-primary" onClick={() => exportTasksToCSV(tasks, 'taskflow-board.csv')}>
            <FiDownload size={15} aria-hidden="true" /> Export CSV
          </button>
        </div>
      </header>

      {loading ? <SkeletonList label="Loading..." /> : <TaskBoard tasks={tasks} onTasksChange={setTasks} />}
    </div>
  );
}
