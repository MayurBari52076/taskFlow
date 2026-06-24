// Splits message text on @mentions and wraps them for highlighting.
function renderWithMentions(text) {
  const parts = text.split(/(@[a-zA-Z0-9_]+)/g);
  return parts.map((part, i) =>
    part.startsWith('@') ? (
      <span key={i} style={{ color: 'var(--color-primary)', fontWeight: 600 }}>
        {part}
      </span>
    ) : (
      <span key={i}>{part}</span>
    )
  );
}

export default function MessageBubble({ message, isOwn }) {
  const time = new Date(message.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

  return (
    <div className={`chat-bubble-row ${isOwn ? 'own' : ''}`}>
      <img
        className="chat-avatar"
        src={message.sender?.avatar || `https://api.dicebear.com/7.x/initials/svg?seed=${message.sender?.name || '?'}`}
        alt={message.sender?.name}
      />
      <div className="chat-bubble">
        {!isOwn && <div className="chat-sender-name">{message.sender?.name}</div>}
        <div>{renderWithMentions(message.text)}</div>
        <span className="chat-timestamp">{time}</span>
      </div>
    </div>
  );
}
