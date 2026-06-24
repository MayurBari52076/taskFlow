const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/authMiddleware');
const { checkTaskRole } = require('../middleware/roleMiddleware');
const { getTaskActivity } = require('../controllers/activityController');

// Nested under /api/tasks - per-task timeline
router.get('/:id/activity', protect, checkTaskRole(['owner', 'collaborator', 'viewer']), getTaskActivity);

module.exports = router;
