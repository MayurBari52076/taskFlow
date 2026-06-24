require('dotenv').config();
const express = require('express');
const http = require('http');
const cors = require('cors');
const helmet = require('helmet');
const mongoSanitize = require('express-mongo-sanitize');
const { Server } = require('socket.io');

const connectDB = require('./config/db');
const { apiLimiter } = require('./middleware/rateLimiter');
const { errorHandler, notFound } = require('./middleware/errorHandler');

const authRoutes = require('./routes/authRoutes');
const taskRoutes = require('./routes/taskRoutes');
const subtaskRoutes = require('./routes/subtaskRoutes');
const collabRoutes = require('./routes/collabRoutes');
const messageRoutes = require('./routes/messageRoutes');
const fileRoutes = require('./routes/fileRoutes');
const activityRoutes = require('./routes/activityRoutes');
const recentActivityRoutes = require('./routes/recentActivityRoutes');
const analyticsRoutes = require('./routes/analyticsRoutes');

const chatSocket = require('./sockets/chatSocket');
const socketAuth = require('./middleware/socketAuth');
const { setIO } = require('./sockets/io');

const app = express();
const server = http.createServer(app);

// --- Core middleware ---
app.use(helmet());
app.use(cors({ origin: process.env.CLIENT_URL || 'http://localhost:5173', credentials: true }));
app.use(express.json());
app.use(mongoSanitize()); // strips $ and . from req.body/query/params keys (NoSQL injection guard)
app.use('/api', apiLimiter);

// --- DB ---
connectDB();

// --- Routes ---
app.get('/api/health', (req, res) => res.json({ status: 'ok' }));
app.use('/api/auth', authRoutes);
app.use('/api/tasks', taskRoutes);
app.use('/api/tasks', subtaskRoutes);   // nested under /api/tasks/:id/subtasks
app.use('/api/tasks', collabRoutes);    // nested under /api/tasks/:id/invite etc.
app.use('/api/tasks', messageRoutes);   // nested under /api/tasks/:id/messages
app.use('/api/tasks', fileRoutes);      // nested under /api/tasks/:id/files
app.use('/api/tasks', activityRoutes);  // nested under /api/tasks/:id/activity
app.use('/api/activity', recentActivityRoutes); // /api/activity/recent
app.use('/api/analytics', analyticsRoutes);     // /api/analytics/summary

// --- Error handling (keep last) ---
app.use(notFound);
app.use(errorHandler);

// --- Socket.io ---
const io = new Server(server, {
  cors: { origin: process.env.CLIENT_URL || 'http://localhost:5173' },
});

socketAuth(io); // verifies JWT, attaches socket.user before 'connection' fires
setIO(io); // lets REST controllers (e.g. collabController) emit notifications

io.on('connection', (socket) => {
  console.log(`Socket connected: ${socket.id} (user: ${socket.user?.name})`);

  // Personal room for direct notifications regardless of which page the user is on
  socket.join(`user_${socket.user._id}`);

  chatSocket(io, socket);

  socket.on('disconnect', () => {
    console.log(`Socket disconnected: ${socket.id}`);
  });
});

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => console.log(`TaskFlow server running on port ${PORT}`));
