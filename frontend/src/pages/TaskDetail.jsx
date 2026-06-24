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

  if (loading) return <p className="tasks-page">Loading...</p>;
  if (!task) return <p className="tasks-page">Task not found.</p>;

  const canEdit = role === 'owner' || role === 'collaborator';

  return (
    <div className="tasks-page">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div>
          <h1>{task.title}</h1>
          <p style={{ color: '#64748b' }}>{task.description}</p>
        </div>
        {role === 'owner' && (
          <button onClick={handleDelete} style={{ background: 'none', border: 'none', color: 'var(--color-danger)' }}>
            Delete Task
          </button>
        )}
      </div>

      <div style={{ margin: '1rem 0' }}>
        <ProgressBar progress={task.progress} />
      </div>

      <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1.5rem', fontSize: '0.8rem', color: '#64748b' }}>
        <span>Status: <strong>{task.status}</strong></span>
        <span>•</span>
        <span>Priority: <strong>{task.priority}</strong></span>
        {task.dueDate && (
          <>
            <span>•</span>
            <span>Due: {new Date(task.dueDate).toLocaleDateString()}</span>
          </>
        )}
      </div>

      <div className="task-form-card">
        <SubtaskList taskId={task._id} subtasks={subtasks} onChange={handleSubtaskChange} canEdit={canEdit} />
      </div>

      <CollaboratorsPanel task={task} isOwner={role === 'owner'} onTaskUpdate={setTask} />

      <div style={{ marginTop: '1.5rem' }}>
        <h3 style={{ fontSize: '0.95rem', marginBottom: '0.6rem' }}>Task Chat</h3>
        <ChatWindow
          taskId={task._id}
          members={[
            task.owner,
            ...(task.collaborators || []).map((c) => c.user),
          ].filter(Boolean)}
        />
      </div>

      <div style={{ marginTop: '1.5rem' }}>
        <h3 style={{ fontSize: '0.95rem', marginBottom: '0.6rem' }}>Files</h3>
        {canEdit && (
          <FileUploader taskId={task._id} onUploaded={(file) => setFiles((prev) => [file, ...prev])} />
        )}
        <div className="file-list">
          {files.length === 0 && <p style={{ color: '#94a3b8', fontSize: '0.85rem' }}>No files yet.</p>}
          {files.map((file) => (
            <FileCard
              key={file._id}
              file={file}
              canDelete={role === 'owner' || file.uploader?._id === user?.id}
              onDelete={handleFileDelete}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
