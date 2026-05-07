const express = require('express');
const router = express.Router();
const { authenticateToken } = require('../middleware/auth');
const taskController = require('../controllers/task.controller');

router.post('/', authenticateToken, taskController.createTask);
router.get('/', authenticateToken, taskController.getTasks);
router.put('/:id', authenticateToken, taskController.updateTask);
router.delete('/:id', authenticateToken, taskController.deleteTask);
router.get('/dashboard/stats', authenticateToken, taskController.getDashboardStats);

module.exports = router;