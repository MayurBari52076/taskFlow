// Re-exports the shared socket connection from SocketContext.
// One authenticated connection per session (see context/SocketContext.jsx),
// rather than a new socket per component.
export { useSocketContext as useSocket } from '../context/SocketContext.jsx';
