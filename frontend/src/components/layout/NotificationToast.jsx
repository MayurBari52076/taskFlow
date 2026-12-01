import { FiUsers, FiCheckCircle, FiFile, FiMessageCircle, FiBell } from 'react-icons/fi';
import { useSocketContext } from '../../context/SocketContext.jsx';

const ICONS = {
  newCollaborator: FiUsers,
  taskCompleted: FiCheckCircle,
  fileUploaded: FiFile,
  newMessage: FiMessageCircle,
};

export default function NotificationToast() {
  const ctx = useSocketContext();
  if (!ctx) return null;
  const { notifications, dismissNotification } = ctx;

  if (notifications.length === 0) return null;

  return (
    <div className="toast-stack" aria-live="polite">
      {notifications.slice(0, 4).map((n) => {
        const Icon = ICONS[n.type] || FiBell;
        return (
          <button
            type="button"
            key={n.id}
            className="toast"
            data-type={n.type}
            onClick={() => dismissNotification(n.id)}
          >
            <Icon size={18} className="toast__icon" aria-hidden="true" />
            <span>{n.message}</span>
          </button>
        );
      })}
    </div>
  );
}
