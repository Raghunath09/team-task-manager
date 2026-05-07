const express = require('express');
const router = express.Router();
const { authenticateToken, authorizeAdmin } = require('../middleware/auth');
const userController = require('../controllers/user.controller');

router.get('/', authenticateToken, authorizeAdmin, userController.getUsers);

module.exports = router;