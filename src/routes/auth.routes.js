const express = require('express');
const router = express.Router();
const { register, login, me } = require('../controllers/auth.controller');
const { authenticate } = require('../middlewares/auth.middleware');
const { validateLogin, validateRegister } = require('../middlewares/validation.middleware');
const { authLimiter } = require('../middlewares/rateLimit.middleware');

/**
 * @route  POST /api/auth/register
 * @desc   Register a new user (principal or teacher)
 * @access Public
 */
router.post('/register', validateRegister, register);

/**
 * @route  POST /api/auth/login
 * @desc   Login and receive JWT token
 * @access Public
 */
router.post('/login', authLimiter, validateLogin, login);

/**
 * @route  GET /api/auth/me
 * @desc   Get current authenticated user
 * @access Private
 */
router.get('/me', authenticate, me);

module.exports = router;
