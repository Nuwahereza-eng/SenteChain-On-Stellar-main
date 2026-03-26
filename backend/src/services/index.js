/**
 * Service exports barrel file
 */

const authService = require('./authService');
const walletService = require('./walletService');
const tokenService = require('./tokenService');
const vaultService = require('./vaultService');
const faucetService = require('./faucetService');

module.exports = {
    authService,
    walletService,
    tokenService,
    vaultService,
    faucetService,
};
