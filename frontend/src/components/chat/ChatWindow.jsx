import { useEffect, useRef, useState } from 'react';
import { FiSend, FiMessageCircle } from 'react-icons/fi';
import { useSocketContext } from '../../context/SocketContext.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import { messageService } from '../../services/messageService.js';
import MessageBubble from './MessageBubble.jsx';
import '../../styles/chat.css';

let typingTimeout = null;

export default function ChatWindow({ taskId, members = [] }) {
  const { socket, connected } = useSocketContext();
  const { user } = useAuth();

  const [messages, setMessages] = useState([]);
  const [text, setText] = useState('');
  const [typingUser, setTypingUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [mentionQuery, setMentionQuery] = useState(null); // string after "@", or null if not mentioning
  const bottomRef = useRef(null);
  const inputRef = useRef(null);

  // Load history once
  useEffect(() => {
    messageService.getHistory(taskId).then((history) => {
      setMessages(history);
      setLoading(false);
    });
  }, [taskId]);

  // Join the task room + listen for live events
  useEffect(() => {
    if (!socket || !connected) return;

    socket.emit('joinTaskRoom', taskId);

    const handleNewMessage = (msg) => {
      if (msg.taskId !== taskId && msg.taskId?.toString() !== taskId) return;
      setMessages((prev) => [...prev, msg]);
    };

    const handleTyping = ({ taskId: t, user: typingUserData }) => {
      if (t !== taskId) return;
      if (typingUserData._id === user?.id) return; // ignore our own typing echo
      setTypingUser(typingUserData.name);
      clearTimeout(typingTimeout);
      typingTimeout = setTimeout(() => setTypingUser(null), 2000);
    };

    socket.on('newMessage', handleNewMessage);
    socket.on('userTyping', handleTyping);

    return () => {
      socket.emit('leaveTaskRoom', taskId);
      socket.off('newMessage', handleNewMessage);
      socket.off('userTyping', handleTyping);
    };
  }, [socket, connected, taskId, user?.id]);

  // Auto-scroll to bottom on new messages
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = (e) => {
    e.preventDefault();
    if (!text.trim() || !socket) return;
    socket.emit('sendMessage', { taskId, text: text.trim() });
    setText('');
    setMentionQuery(null);
  };

  const handleChange = (e) => {
    const value = e.target.value;
    setText(value);
    socket?.emit('typing', { taskId });

    // Detect an in-progress "@mention" right before the cursor
    const cursor = e.target.selectionStart;
    const upToCursor = value.slice(0, cursor);
    const match = upToCursor.match(/@([a-zA-Z0-9_]*)$/);
    setMentionQuery(match ? match[1] : null);
  };

  const handleSelectMention = (name) => {
    const cursor = inputRef.current?.selectionStart ?? text.length;
    const upToCursor = text.slice(0, cursor);
    const afterCursor = text.slice(cursor);
    const newUpToCursor = upToCursor.replace(/@([a-zA-Z0-9_]*)$/, `@${name} `);
    setText(newUpToCursor + afterCursor);
    setMentionQuery(null);
    inputRef.current?.focus();
  };

  const matchingMembers =
    mentionQuery !== null
      ? members.filter((m) => m.name.toLowerCase().startsWith(mentionQuery.toLowerCase())).slice(0, 5)
      : [];

  return (
    <div className="chat-window">
      <div className="chat-messages">
        {loading && <p style={{ color: '#94a3b8', fontSize: '0.85rem' }}>Loading messages...</p>}
        {!loading && messages.length === 0 && (
          <p style={{ color: '#94a3b8', fontSize: '0.85rem', display: 'flex', alignItems: 'center', gap: 6 }}>
            <FiMessageCircle /> No messages yet. Say hello!
          </p>
        )}
        {messages.map((msg) => (
          <MessageBubble key={msg._id} message={msg} isOwn={msg.sender?._id === user?.id} />
        ))}
        <div ref={bottomRef} />
      </div>

      {typingUser && <div className="chat-typing">{typingUser} is typing...</div>}

      <form className="chat-input-bar" onSubmit={handleSend} style={{ position: 'relative' }}>
        {matchingMembers.length > 0 && (
          <div
            style={{
              position: 'absolute',
              bottom: '100%',
              left: '0.6rem',
              background: 'var(--color-surface)',
              border: '1px solid var(--color-border)',
              borderRadius: 8,
              boxShadow: 'var(--shadow-card)',
              marginBottom: '0.4rem',
              overflow: 'hidden',
              minWidth: 160,
            }}
          >
            {matchingMembers.map((m) => (
              <div
                key={m._id}
                onClick={() => handleSelectMention(m.name)}
                style={{
                  padding: '0.5rem 0.75rem',
                  fontSize: '0.85rem',
                  cursor: 'pointer',
                  color: 'var(--color-text)',
                }}
                onMouseDown={(e) => e.preventDefault()}
              >
                @{m.name}
              </div>
            ))}
          </div>
        )}
        <input
          ref={inputRef}
          type="text"
          placeholder={connected ? 'Type a message... (@ to mention)' : 'Connecting...'}
          value={text}
          onChange={handleChange}
          disabled={!connected}
        />
        <button className="chat-send-btn" type="submit" disabled={!connected || !text.trim()}>
          <FiSend size={16} />
        </button>
      </form>
    </div>
  );
}