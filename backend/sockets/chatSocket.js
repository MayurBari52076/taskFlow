const Message = require('../models/Message');
const Task = require('../models/Task');
const { logActivity } = require('../services/activityService');
const { stripHtml } = require('../utils/sanitize');

// Confirms socket.user is allowed to be in this task's room (owner/collaborator/viewer)
async function userCanAccessTask(userId, taskId) {
  const task = await Task.findById(taskId);
  if (!task) return false;
  if (task.owner.toString() === userId.toString()) return true;
  return task.collaborators.some((c) => c.user.toString() === userId.toString());
}

module.exports = function chatSocket(io, socket) {
  socket.on('joinTaskRoom', async (taskId) => {
    const allowed = await userCanAccessTask(socket.user._id, taskId);
    if (!allowed) {
      return socket.emit('chatError', { message: 'You do not have access to this task chat' });
    }
    socket.join(`task_${taskId}`);
  });

  socket.on('leaveTaskRoom', (taskId) => {
    socket.leave(`task_${taskId}`);
  });

  socket.on('sendMessage', async ({ taskId, text }) => {
    try {
      if (!text || !text.trim()) return;

      const allowed = await userCanAccessTask(socket.user._id, taskId);
      if (!allowed) {
        return socket.emit('chatError', { message: 'You do not have access to this task chat' });
      }

      const message = await Message.create({
        taskId,
        sender: socket.user._id,
        text: stripHtml(text.trim()),
      });

      const payload = {
        _id: message._id,
        taskId,
        text: message.text,
        timestamp: message.timestamp,
        sender: {
          _id: socket.user._id,
          name: socket.user.name,
          avatar: socket.user.avatar,
        },
      };

      io.to(`task_${taskId}`).emit('newMessage', payload);
      await logActivity(taskId, socket.user._id, 'sent a message');
    } catch (err) {
      socket.emit('chatError', { message: 'Failed to send message' });
    }
  });

  socket.on('typing', ({ taskId }) => {
    socket.to(`task_${taskId}`).emit('userTyping', {
      taskId,
      user: { _id: socket.user._id, name: socket.user.name },
    });
  });

  socket.on('stopTyping', ({ taskId }) => {
    socket.to(`task_${taskId}`).emit('userStoppedTyping', {
      taskId,
      userId: socket.user._id,
    });
  });

  socket.on('markRead', async ({ taskId, messageIds }) => {
    try {
      if (!Array.isArray(messageIds) || messageIds.length === 0) return;
      await Message.updateMany(
        { _id: { $in: messageIds } },
        { $addToSet: { readBy: socket.user._id } }
      );
      socket.to(`task_${taskId}`).emit('messagesRead', { taskId, userId: socket.user._id, messageIds });
    } catch (err) {
      // non-critical, fail silently
    }
  });
};
