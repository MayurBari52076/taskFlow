// Personal rooms (`user_<id>`) let us push notifications to someone regardless of
// which page/task they're currently viewing. Task rooms (`task_<id>`) are joined
// while a user has that task's chat open (see chatSocket.js).

function notifyTaskRoom(io, taskId, event, payload) {
  if (!io) return;
  io.to(`task_${taskId}`).emit(event, payload);
}

function notifyUser(io, userId, event, payload) {
  if (!io) return;
  io.to(`user_${userId}`).emit(event, payload);
}

// Notify everyone relevant to a task (owner + all collaborators) at once.
function notifyTaskMembers(io, task, event, payload) {
  if (!io || !task) return;
  notifyUser(io, task.owner, event, payload);
  task.collaborators.forEach((c) => notifyUser(io, c.user, event, payload));
}

module.exports = { notifyTaskRoom, notifyUser, notifyTaskMembers };
