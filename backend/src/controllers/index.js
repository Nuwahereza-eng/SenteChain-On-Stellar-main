/**
 * Controller exports barrel file
 */

const authController = require('./authController');
const walletController = require('./walletController');
const vaultController = require('./vaultController');
const faucetController = require('./faucetController');

module.exports = {
    authController,
    walletController,
    vaultController,
    faucetController,
};
