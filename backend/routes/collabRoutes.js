const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/authMiddleware');
const { checkTaskRole } = require('../middleware/roleMiddleware');
const { sendInvite, validateInvite, acceptInvite, removeMember } = require('../controllers/collabController');

router.post('/:id/invite', protect, checkTaskRole(['owner']), sendInvite);
router.get('/invite/:token', validateInvite);              // public - preview before login
router.post('/invite/:token/accept', protect, acceptInvite); // requires login + matching email
router.delete('/:id/members/:userId', protect, checkTaskRole(['owner']), removeMember);

module.exports = router;
