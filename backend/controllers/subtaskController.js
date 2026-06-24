const Subtask = require('../models/Subtask');
const Task = require('../models/Task');
const { getIO } = require('../sockets/io');
const { notifyTaskRoom, notifyTaskMembers } = require('../sockets/notificationSocket');
const { logActivity } = require('../services/activityService');
const { stripHtml } = require('../utils/sanitize');

// Recalculates a task's progress % and status based on its subtasks.
// Called after any subtask create/update/delete. `actorUserId` is who triggered
// the change, used only for the auto-completion activity log entry.
async function recalculateTaskProgress(taskId, actorUserId) {
  const subtasks = await Subtask.find({ taskId });
  const task = await Task.findById(taskId);
  if (!task) return null;

  const total = subtasks.length;
  const completed = subtasks.filter((s) => s.completed).length;
  const wasCompleted = task.status === 'completed';

  const progress = total === 0 ? 0 : Math.round((completed / total) * 100);
  task.progress = progress;

  if (total > 0 && completed === total) {
    task.status = 'completed';
  } else if (progress > 0 && task.status === 'completed') {
    // Someone un-checked a subtask on a previously-completed task
    task.status = 'active';
  } else if (progress > 0 && task.status === 'pending') {
    task.status = 'active';
  }

  await task.save();

  if (!wasCompleted && task.status === 'completed') {
    const io = getIO();
    notifyTaskRoom(io, task._id, 'taskCompleted', { taskId: task._id, taskTitle: task.title });
    notifyTaskMembers(io, task, 'notification', {
      type: 'taskCompleted',
      message: `"${task.title}" was completed 🎉`,
      taskId: task._id,
    });
    if (actorUserId) {
      await logActivity(task._id, actorUserId, `completed task "${task.title}" (all subtasks done)`);
    }
  }

  return task;
}

// Checks the requesting user's role on a task (owner/collaborator/viewer).
// Used here because subtask update/delete routes only have :subId, not :id.
async function getRoleForTask(task, userId) {
  if (!task) return null;
  if (task.owner.toString() === userId.toString()) return 'owner';
  const collab = task.collaborators.find((c) => c.user.toString() === userId.toString());
  return collab ? collab.role : null;
}

// POST /api/tasks/:id/subtasks  (role already checked by route middleware: owner/collaborator)
const addSubtask = async (req, res, next) => {
  try {
    const { title } = req.body;
    if (!title) return res.status(400).json({ message: 'Subtask title is required' });

    const subtask = await Subtask.create({ taskId: req.params.id, title: stripHtml(title.trim()) });
    const task = await recalculateTaskProgress(req.params.id, req.user._id);
    await logActivity(req.params.id, req.user._id, `added subtask "${subtask.title}"`);

    return res.status(201).json({ subtask, task });
  } catch (err) {
    next(err);
  }
};

// PUT /api/tasks/subtasks/:subId  (toggle completed, or edit title)
const updateSubtask = async (req, res, next) => {
  try {
    const subtask = await Subtask.findById(req.params.subId);
    if (!subtask) return res.status(404).json({ message: 'Subtask not found' });

    const task = await Task.findById(subtask.taskId);
    const role = await getRoleForTask(task, req.user._id);
    if (!role || role === 'viewer') {
      return res.status(403).json({ message: 'Access denied for this action' });
    }

    const { title, completed } = req.body;
    const wasCompleted = subtask.completed;
    if (title !== undefined) subtask.title = stripHtml(title.trim());
    if (completed !== undefined) subtask.completed = completed;
    await subtask.save();

    const updatedTask = await recalculateTaskProgress(subtask.taskId, req.user._id);

    if (completed !== undefined && completed !== wasCompleted) {
      await logActivity(
        subtask.taskId,
        req.user._id,
        completed ? `completed subtask "${subtask.title}"` : `reopened subtask "${subtask.title}"`
      );
    }

    return res.json({ subtask, task: updatedTask });
  } catch (err) {
    next(err);
  }
};

// DELETE /api/tasks/subtasks/:subId
const deleteSubtask = async (req, res, next) => {
  try {
    const subtask = await Subtask.findById(req.params.subId);
    if (!subtask) return res.status(404).json({ message: 'Subtask not found' });

    const task = await Task.findById(subtask.taskId);
    const role = await getRoleForTask(task, req.user._id);
    if (!role || role === 'viewer') {
      return res.status(403).json({ message: 'Access denied for this action' });
    }

    const taskId = subtask.taskId;
    await subtask.deleteOne();
    const updatedTask = await recalculateTaskProgress(taskId, req.user._id);

    return res.json({ message: 'Subtask deleted', task: updatedTask });
  } catch (err) {
    next(err);
  }
};

module.exports = { addSubtask, updateSubtask, deleteSubtask };
