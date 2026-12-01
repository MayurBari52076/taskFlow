import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { taskService } from '../services/taskService.js';
import { fileService } from '../services/fileService.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useSocketContext } from '../context/SocketContext.jsx';
import ProgressBar from '../components/tasks/ProgressBar.jsx';
import SubtaskList from '../components/tasks/SubtaskList.jsx';
import CollaboratorsPanel from '../components/tasks/CollaboratorsPanel.jsx';
import ChatWindow from '../components/chat/ChatWindow.jsx';
import FileUploader from '../components/files/FileUploader.jsx';
import FileCard from '../components/files/FileCard.jsx';
import SkeletonList from '../components/ui/Skeleton.jsx';
import '../styles/tasks.css';
import '../styles/files.css';

export default function TaskDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { socket } = useSocketContext() || {};
  const { user } = useAuth();

  const [task, setTask] = useState(null);
  const [subtasks, setSubtasks] = useState([]);
  const [role, setRole] = useState(null);
  const [loading, setLoading] = useState(true);
  const [files, setFiles] = useState([]);

  useEffect(() => {
    taskService.getTask(id).then((data) => {
      setTask(data.task);
      setSubtasks(data.subtasks);
      setRole(data.role);
      setLoading(false);
    });
    fileService.getFiles(id).then(setFiles);
  }, [id]);

  // Live-update the file list when anyone on the task uploads something
  useEffect(() => {
    if (!socket) return;
    const handleFileUploaded = (payload) => {
      if (payload.taskId !== id && payload.taskId?.toString() !== id) return;
      setFiles((prev) => [payload.file, ...prev]);
    };
    socket.on('fileUploaded', handleFileUploaded);
    return () => socket.off('fileUploaded', handleFileUploaded);
  }, [socket, id]);

  const handleFileDelete = async (fileId) => {
    if (!window.confirm('Delete this file?')) return;
    await fileService.deleteFile(id, fileId);
    setFiles((prev) => prev.filter((f) => f._id !== fileId));
  };

  const handleSubtaskChange = ({ subtasks: updatedSubs, task: updatedTask }) => {
    setSubtasks(updatedSubs);
    if (updatedTask) setTask(updatedTask);
  };

  const handleDelete = async () => {
    if (!window.confirm('Delete this task permanently?')) return;
    await taskService.deleteTask(id);
    navigate('/my-tasks');
  };

  if (loading) return <div className="tasks-page"><SkeletonList label="Loading..." rows={3} /></div>;
  if (!task) return <p className="tasks-page">Task not found.</p>;

  const canEdit = role === 'owner' || role === 'collaborator';

  return (
    <div className="tasks-page td">
      <header className="td-head">
        <div className="td-head__main">
          <h1>{task.title}</h1>
          <p className="td-desc">{task.description}</p>
        </div>
        <div className="td-head__side">
          {role && <span className="tag" data-role={role}>{role}</span>}
          {role === 'owner' && (
            <button onClick={handleDelete} className="btn btn-danger btn-sm">
              Delete Task
            </button>
          )}
        </div>
      </header>

      <div className="td-progress">
        <ProgressBar progress={task.progress} />
      </div>

      <div className="td-meta">
        <span className="td-meta__item">Status: <strong className="tag" data-status={task.status}>{task.status}</strong></span>
        <span className="td-meta__item">Priority: <strong className="tag" data-priority={task.priority}>{task.priority}</strong></span>
        {task.dueDate && <span className="td-meta__item">Due: {new Date(task.dueDate).toLocaleDateString()}</span>}
      </div>

      {role === 'viewer' && <p className="td-readonly">Read-only: you are a viewer on this task.</p>}

      <div className="td-grid">
        <section className="td-sub task-form-card">
          <SubtaskList taskId={task._id} subtasks={subtasks} onChange={handleSubtaskChange} canEdit={canEdit} />
        </section>

        <section className="td-collab">
          <CollaboratorsPanel task={task} isOwner={role === 'owner'} onTaskUpdate={setTask} />
        </section>

        <section className="td-chat">
          <h3 className="section-title">Task Chat</h3>
          <ChatWindow
            taskId={task._id}
            members={[
              task.owner,
              ...(task.collaborators || []).map((c) => c.user),
            ].filter(Boolean)}
          />
        </section>

        <section className="td-files">
          <h3 className="section-title">Files</h3>
          {canEdit && (
            <FileUploader taskId={task._id} onUploaded={(file) => setFiles((prev) => [file, ...prev])} />
          )}
          <div className="file-list">
            {files.length === 0 && <p className="empty">No files yet.</p>}
            {files.map((file) => (
              <FileCard
                key={file._id}
                file={file}
                canDelete={role === 'owner' || file.uploader?._id === user?.id}
                onDelete={handleFileDelete}
              />
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
