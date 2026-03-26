/**
 * Request Validation Middleware
 * Uses express-validator to validate incoming requests
 */

const { validationResult, body } = require('express-validator');
const { ApiError } = require('../utils');

// Validate and throw if errors exist
const validate = (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        const message = errors.array().map((e) => e.msg).join(', ');
        throw ApiError.badRequest(message);
    }
    next();
};

// Auth validation rules
const registerRules = [
    body('email')
        .optional()
        .isEmail()
        .normalizeEmail()
        .withMessage('Invalid email format'),
    body('phone')
        .optional()
        .isMobilePhone()
        .withMessage('Invalid phone number'),
    body('password')
        .isLength({ min: 6 })
        .withMessage('Password must be at least 6 characters'),
    body().custom((value, { req }) => {
        if (!req.body.email && !req.body.phone) {
            throw new Error('Email or phone is required');
        }
        return true;
    }),
];

const loginRules = [
    body('email').optional().isEmail().normalizeEmail(),
    body('phone').optional().isMobilePhone(),
    body('password').notEmpty().withMessage('Password is required'),
];

// Wallet validation rules
const sendTokensRules = [
    body('toAddress')
        .isLength({ min: 56, max: 56 })
        .withMessage('Invalid Stellar address'),
    body('amount')
        .isFloat({ min: 0.000001 })
        .withMessage('Amount must be greater than 0'),
];

// Vault validation rules
const depositRules = [
    body('amount')
        .isFloat({ min: 0.000001 })
        .withMessage('Amount must be greater than 0'),
    body('lockDays')
        .isInt({ min: 1, max: 365 })
        .withMessage('Lock period must be 1-365 days'),
];

module.exports = {
    validate,
    registerRules,
    loginRules,
    sendTokensRules,
    depositRules,
};
