const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/authMiddleware');
const { checkTaskRole } = require('../middleware/roleMiddleware');
const { getMessageHistory } = require('../controllers/messageController');

// Live messages are sent/received over Socket.io (see sockets/chatSocket.js).
// This REST endpoint just loads history when a user opens a task's chat.
router.get('/:id/messages', protect, checkTaskRole(['owner', 'collaborator', 'viewer']), getMessageHistory);

module.exports = router;
