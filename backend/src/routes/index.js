/**
 * Route exports barrel file
 */

const authRoutes = require('./authRoutes');
const walletRoutes = require('./walletRoutes');
const vaultRoutes = require('./vaultRoutes');
const faucetRoutes = require('./faucetRoutes');

module.exports = {
    authRoutes,
    walletRoutes,
    vaultRoutes,
    faucetRoutes,
};
