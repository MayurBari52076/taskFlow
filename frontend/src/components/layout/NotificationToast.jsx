import { useSocketContext } from '../../context/SocketContext.jsx';

const ICONS = {
  newCollaborator: '🤝',
  taskCompleted: '🎉',
  fileUploaded: '📁',
  newMessage: '💬',
};

export default function NotificationToast() {
  const ctx = useSocketContext();
  if (!ctx) return null;
  const { notifications, dismissNotification } = ctx;

  if (notifications.length === 0) return null;

  return (
    <div
      style={{
        position: 'fixed',
        top: 16,
        right: 16,
        zIndex: 1000,
        display: 'flex',
        flexDirection: 'column',
        gap: '0.5rem',
        maxWidth: 320,
      }}
    >
      {notifications.slice(0, 4).map((n) => (
        <div
          key={n.id}
          onClick={() => dismissNotification(n.id)}
          style={{
            background: '#fff',
            borderRadius: 10,
            boxShadow: '0 6px 20px rgba(15,23,42,0.15)',
            padding: '0.75rem 1rem',
            fontSize: '0.85rem',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
            borderLeft: '3px solid var(--color-primary)',
          }}
        >
          <span>{ICONS[n.type] || '🔔'}</span>
          <span>{n.message}</span>
        </div>
      ))}
    </div>
  );
}
