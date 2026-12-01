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
        {loading && <p className="chat-note">Loading messages...</p>}
        {!loading && messages.length === 0 && (
          <p className="chat-note">
            <FiMessageCircle aria-hidden="true" /> No messages yet. Say hello!
          </p>
        )}
        {messages.map((msg) => (
          <MessageBubble key={msg._id} message={msg} isOwn={msg.sender?._id === user?.id} />
        ))}
        <div ref={bottomRef} />
      </div>

      {typingUser && <div className="chat-typing" aria-live="polite">{typingUser} is typing...</div>}

      <form className="chat-input-bar" onSubmit={handleSend}>
        {matchingMembers.length > 0 && (
          <div className="mention-menu" role="listbox" aria-label="Mention a member">
            {matchingMembers.map((m) => (
              <div
                key={m._id}
                className="mention-item"
                role="option"
                aria-selected="false"
                onClick={() => handleSelectMention(m.name)}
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
          <FiSend size={16} aria-label="Send" />
        </button>
      </form>
    </div>
  );
}
