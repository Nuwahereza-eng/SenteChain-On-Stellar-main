/**
 * Global Error Handler Middleware
 * Catches all errors and returns standardized responses
 */

const { ApiError } = require('../utils');
const config = require('../config');

const errorHandler = (err, req, res, next) => {
    let error = err;

    // Log error in development
    if (config.nodeEnv === 'development') {
        console.error('Error:', err);
    }

    // Convert non-ApiError to ApiError
    if (!(error instanceof ApiError)) {
        error = ApiError.internal(
            config.nodeEnv === 'development' ? err.message : 'Internal server error'
        );
    }

    const response = {
        success: false,
        message: error.message,
        ...(config.nodeEnv === 'development' && { stack: err.stack }),
    };

    res.status(error.statusCode).json(response);
};

module.exports = errorHandler;
