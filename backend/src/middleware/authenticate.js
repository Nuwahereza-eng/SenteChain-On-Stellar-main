/**
 * JWT Authentication Middleware
 * Validates and extracts user from JWT token
 */

const jwt = require('jsonwebtoken');
const config = require('../config');
const { ApiError } = require('../utils');

const authenticate = (req, res, next) => {
    try {
        const authHeader = req.headers.authorization;

        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            throw ApiError.unauthorized('No token provided');
        }

        const token = authHeader.split(' ')[1];
        const decoded = jwt.verify(token, config.jwt.secret);

        req.user = {
            id: decoded.userId,
            email: decoded.email,
            stellarPublicKey: decoded.stellarPublicKey,
        };

        next();
    } catch (error) {
        if (error instanceof jwt.JsonWebTokenError) {
            next(ApiError.unauthorized('Invalid token'));
        } else if (error instanceof jwt.TokenExpiredError) {
            next(ApiError.unauthorized('Token expired'));
        } else {
            next(error);
        }
    }
};

module.exports = authenticate;
