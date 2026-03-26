/**
 * Auth Controller
 * Handles authentication HTTP requests
 */

const { authService } = require('../services');
const { asyncHandler } = require('../utils');

/**
 * Register a new user
 * POST /auth/register
 */
const register = asyncHandler(async (req, res) => {
    const { email, phone, password } = req.body;

    const result = await authService.register({ email, phone, password });

    res.status(201).json({
        success: true,
        message: 'Registration successful',
        data: result,
    });
});

/**
 * Login user
 * POST /auth/login
 */
const login = asyncHandler(async (req, res) => {
    const { email, phone, password } = req.body;

    const result = await authService.login({ email, phone, password });

    res.json({
        success: true,
        message: 'Login successful',
        data: result,
    });
});

/**
 * Get current user profile
 * GET /auth/me
 */
const getProfile = asyncHandler(async (req, res) => {
    const user = await authService.getUserById(req.user.id);

    res.json({
        success: true,
        data: { user },
    });
});

module.exports = {
    register,
    login,
    getProfile,
};
