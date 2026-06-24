const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/authMiddleware');
const { getRecentActivity } = require('../controllers/activityController');

// Mounted standalone at /api/activity - cross-task feed for the sidebar "Activity" page
router.get('/recent', protect, getRecentActivity);

module.exports = router;
