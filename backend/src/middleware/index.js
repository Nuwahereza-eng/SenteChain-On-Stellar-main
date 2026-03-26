/**
 * Middleware exports barrel file
 */

const authenticate = require('./authenticate');
const errorHandler = require('./errorHandler');
const {
    validate,
    registerRules,
    loginRules,
    sendTokensRules,
    depositRules,
} = require('./validate');

module.exports = {
    authenticate,
    errorHandler,
    validate,
    registerRules,
    loginRules,
    sendTokensRules,
    depositRules,
};
