const Activity = require('../models/Activity');

// Logs a timeline entry. Failures here should never break the calling
// operation (e.g. don't fail a task creation just because logging failed).
async function logActivity(taskId, userId, action) {
  try {
    await Activity.create({ taskId, user: userId, action });
  } catch (err) {
    console.error('Failed to log activity:', err.message);
  }
}

module.exports = { logActivity };
