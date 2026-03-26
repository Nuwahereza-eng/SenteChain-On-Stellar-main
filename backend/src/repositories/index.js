/**
 * Repository exports barrel file
 */

const userRepository = require('./userRepository');
const vaultRepository = require('./vaultRepository');
const faucetRepository = require('./faucetRepository');
const transactionRepository = require('./transactionRepository');

module.exports = {
    userRepository,
    vaultRepository,
    faucetRepository,
    transactionRepository,
};
