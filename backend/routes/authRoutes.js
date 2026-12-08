const express = require('express');
const { register, login, getUsers, updateUserRole } = require('../controllers/authController');
const authGuard = require('../middleware/authGuard');
const authorize = require('../middleware/authorize');

const router = express.Router();

router.post('/register', register);
router.post('/login', login);
router.get('/users', authGuard, authorize('admin'), getUsers);
router.patch('/users/:id/role', authGuard, authorize('admin'), updateUserRole);

module.exports = router;
