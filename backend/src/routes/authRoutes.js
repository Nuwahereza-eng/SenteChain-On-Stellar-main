/**
 * Auth Routes
 * /auth endpoints
 */

const express = require('express');
const { authController } = require('../controllers');
const { authenticate, validate, registerRules, loginRules } = require('../middleware');

const router = express.Router();

// POST /auth/register
router.post('/register', registerRules, validate, authController.register);

// POST /auth/login
router.post('/login', loginRules, validate, authController.login);

// GET /auth/me (protected)
router.get('/me', authenticate, authController.getProfile);

module.exports = router;
