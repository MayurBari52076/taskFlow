const Task = require('../models/Task');

// GET /api/analytics/summary
const getSummary = async (req, res, next) => {
  try {
    const userId = req.user._id;

    const tasks = await Task.find({
      $or: [{ owner: userId }, { 'collaborators.user': userId }],
    });

    const total = tasks.length;
    const completed = tasks.filter((t) => t.status === 'completed').length;
    const pending = tasks.filter((t) => t.status === 'pending').length;
    const active = tasks.filter((t) => t.status === 'active').length;
    const teamTasks = tasks.filter((t) => t.collaborators.length > 0).length;
    const completionRate = total === 0 ? 0 : Math.round((completed / total) * 100);

    const byPriority = {
      low: tasks.filter((t) => t.priority === 'low').length,
      medium: tasks.filter((t) => t.priority === 'medium').length,
      high: tasks.filter((t) => t.priority === 'high').length,
    };

    return res.json({
      total,
      completed,
      pending,
      active,
      teamTasks,
      completionRate,
      byStatus: { pending, active, completed },
      byPriority,
    });
  } catch (err) {
    next(err);
  }
};

module.exports = { getSummary };
