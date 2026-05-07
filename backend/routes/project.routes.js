const express = require('express');
const router = express.Router();
const { authenticateToken, authorizeAdmin } = require('../middleware/auth');
const projectController = require('../controllers/project.controller');

router.post('/', authenticateToken, authorizeAdmin, projectController.createProject);
router.get('/', authenticateToken, projectController.getProjects);
router.put('/:id', authenticateToken, projectController.updateProject);
router.get('/stats', authenticateToken, projectController.getProjectStats);

module.exports = router;