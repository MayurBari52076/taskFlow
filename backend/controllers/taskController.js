const Task = require('../models/Task');
const Subtask = require('../models/Subtask');
const { logActivity } = require('../services/activityService');
const { stripHtml } = require('../utils/sanitize');

// GET /api/tasks
// Query params: search, status, priority, sort (newest|oldest|due|alpha), scope (mine|collab|all)
const getTasks = async (req, res, next) => {
  try {
    const { search, status, priority, sort, scope } = req.query;
    const userId = req.user._id;

    // Base visibility: tasks the user owns OR is a collaborator/viewer on
    const visibility = {
      $or: [{ owner: userId }, { 'collaborators.user': userId }],
    };

    const filters = [visibility];

    if (scope === 'mine') {
      filters[0] = { owner: userId };
    } else if (scope === 'collab') {
      filters[0] = { 'collaborators.user': userId };
    }

    if (status) filters.push({ status });
    if (priority) filters.push({ priority });

    if (search) {
      const regex = new RegExp(search, 'i');
      filters.push({ $or: [{ title: regex }, { description: regex }, { tags: regex }] });
    }

    const query = filters.length > 1 ? { $and: filters } : filters[0];

    let sortOption = { createdAt: -1 }; // newest first by default
    if (sort === 'oldest') sortOption = { createdAt: 1 };
    else if (sort === 'due') sortOption = { dueDate: 1 };
    else if (sort === 'alphabetical') sortOption = { title: 1 };

    const tasks = await Task.find(query)
      .sort(sortOption)
      .populate('owner', 'name email avatar')
      .populate('collaborators.user', 'name email avatar');

    return res.json({ tasks });
  } catch (err) {
    next(err);
  }
};

// POST /api/tasks
const createTask = async (req, res, next) => {
  try {
    const { title, description, priority, dueDate, tags } = req.body;

    if (!title) {
      return res.status(400).json({ message: 'Title is required' });
    }

    const task = await Task.create({
      title: stripHtml(title.trim()),
      description: stripHtml(description || ''),
      priority: priority || 'medium',
      dueDate: dueDate || undefined,
      tags: Array.isArray(tags) ? tags.map(stripHtml) : tags ? [stripHtml(tags)] : [],
      owner: req.user._id,
      collaborators: [],
      progress: 0,
      status: 'pending',
    });

    await logActivity(task._id, req.user._id, `created task "${task.title}"`);

    return res.status(201).json({ task });
  } catch (err) {
    next(err);
  }
};

// GET /api/tasks/:id  (req.task already loaded by checkTaskRole)
const getTaskById = async (req, res, next) => {
  try {
    const task = await Task.findById(req.params.id)
      .populate('owner', 'name email avatar')
      .populate('collaborators.user', 'name email avatar');

    const subtasks = await Subtask.find({ taskId: task._id }).sort({ createdAt: 1 });

    return res.json({ task, subtasks, role: req.taskRole });
  } catch (err) {
    next(err);
  }
};

// PUT /api/tasks/:id
const updateTask = async (req, res, next) => {
  try {
    const { title, description, priority, dueDate, tags, status } = req.body;
    const task = req.task; // attached by checkTaskRole

    if (title !== undefined) task.title = stripHtml(title.trim());
    if (description !== undefined) task.description = stripHtml(description);
    if (priority !== undefined) task.priority = priority;
    if (dueDate !== undefined) task.dueDate = dueDate;
    if (tags !== undefined) task.tags = (Array.isArray(tags) ? tags : [tags]).map(stripHtml);
    // Manual status override allowed, but subtask completion will recalculate it automatically
    if (status !== undefined) task.status = status;

    await task.save();

    return res.json({ task });
  } catch (err) {
    next(err);
  }
};

// DELETE /api/tasks/:id  (owner only - enforced by route middleware)
const deleteTask = async (req, res, next) => {
  try {
    const task = req.task;
    await Subtask.deleteMany({ taskId: task._id });
    await task.deleteOne();

    return res.json({ message: 'Task deleted' });
  } catch (err) {
    next(err);
  }
};

module.exports = { getTasks, createTask, getTaskById, updateTask, deleteTask };
