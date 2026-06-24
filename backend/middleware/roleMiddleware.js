const Task = require('../models/Task');

/**
 * checkTaskRole(['owner']) -> only owner can pass
 * checkTaskRole(['owner', 'collaborator']) -> owner or collaborator can pass
 * Attaches req.taskRole = 'owner' | 'collaborator' | 'viewer'
 */
const checkTaskRole = (allowedRoles = []) => {
  return async (req, res, next) => {
    try {
      const task = await Task.findById(req.params.id || req.params.taskId);
      if (!task) return res.status(404).json({ message: 'Task not found' });

      const userId = req.user._id.toString();
      let role = null;

      if (task.owner.toString() === userId) {
        role = 'owner';
      } else {
        const collab = task.collaborators.find((c) => c.user.toString() === userId);
        if (collab) role = collab.role; // 'collaborator' | 'viewer'
      }

      if (!role || (allowedRoles.length && !allowedRoles.includes(role))) {
        return res.status(403).json({ message: 'Access denied for this action' });
      }

      req.task = task;
      req.taskRole = role;
      next();
    } catch (err) {
      return res.status(500).json({ message: 'Role check failed', error: err.message });
    }
  };
};

module.exports = { checkTaskRole };
