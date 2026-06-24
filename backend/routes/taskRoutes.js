const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/authMiddleware');
const { checkTaskRole } = require('../middleware/roleMiddleware');
const { getTasks, createTask, getTaskById, updateTask, deleteTask } = require('../controllers/taskController');

router.get('/', protect, getTasks);
router.post('/', protect, createTask);
router.get('/:id', protect, checkTaskRole(['owner', 'collaborator', 'viewer']), getTaskById);
router.put('/:id', protect, checkTaskRole(['owner', 'collaborator']), updateTask);
router.delete('/:id', protect, checkTaskRole(['owner']), deleteTask);

module.exports = router;
