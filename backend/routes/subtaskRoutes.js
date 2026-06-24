const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/authMiddleware');
const { checkTaskRole } = require('../middleware/roleMiddleware');
const { addSubtask, updateSubtask, deleteSubtask } = require('../controllers/subtaskController');

router.post('/:id/subtasks', protect, checkTaskRole(['owner', 'collaborator']), addSubtask);
router.put('/subtasks/:subId', protect, updateSubtask);     // role checked inside controller (needs taskId lookup first)
router.delete('/subtasks/:subId', protect, deleteSubtask);  // same

module.exports = router;
