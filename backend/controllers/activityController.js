const Activity = require('../models/Activity');
const Task = require('../models/Task');

// GET /api/tasks/:id/activity  (role already checked by route middleware)
const getTaskActivity = async (req, res, next) => {
  try {
    const activity = await Activity.find({ taskId: req.params.id })
      .sort({ timestamp: -1 })
      .limit(100)
      .populate('user', 'name avatar');

    return res.json({ activity });
  } catch (err) {
    next(err);
  }
};

// GET /api/activity/recent  (cross-task feed for the sidebar "Activity" page)
const getRecentActivity = async (req, res, next) => {
  try {
    const userId = req.user._id;

    // Only show activity from tasks this user can actually see
    const visibleTasks = await Task.find({
      $or: [{ owner: userId }, { 'collaborators.user': userId }],
    }).select('_id title');

    const taskIds = visibleTasks.map((t) => t._id);
    const titleById = Object.fromEntries(visibleTasks.map((t) => [t._id.toString(), t.title]));

    const activity = await Activity.find({ taskId: { $in: taskIds } })
      .sort({ timestamp: -1 })
      .limit(50)
      .populate('user', 'name avatar');

    const enriched = activity.map((a) => ({
      ...a.toObject(),
      taskTitle: titleById[a.taskId.toString()],
    }));

    return res.json({ activity: enriched });
  } catch (err) {
    next(err);
  }
};

module.exports = { getTaskActivity, getRecentActivity };
