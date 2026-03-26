/**
 * Wallet Controller
 * Handles wallet and token HTTP requests
 */

const { tokenService } = require('../services');
const { asyncHandler } = require('../utils');

/**
 * Get wallet balance
 * GET /wallet/balance
 */
const getBalance = asyncHandler(async (req, res) => {
    const balance = await tokenService.getBalance(req.user.id);

    res.json({
        success: true,
        data: balance,
    });
});

/**
 * Send tokens to another address
 * POST /wallet/send
 */
const sendTokens = asyncHandler(async (req, res) => {
    const { toAddress, amount } = req.body;

    const result = await tokenService.sendTokens(
        req.user.id,
        toAddress,
        parseFloat(amount)
    );

    res.json({
        success: true,
        message: 'Transfer successful',
        data: result,
    });
});

/**
 * Get transaction history
 * GET /wallet/transactions
 */
const getTransactions = asyncHandler(async (req, res) => {
    const limit = parseInt(req.query.limit) || 20;

    const transactions = await tokenService.getTransactionHistory(
        req.user.id,
        limit
    );

    res.json({
        success: true,
        data: { transactions },
    });
});

module.exports = {
    getBalance,
    sendTokens,
    getTransactions,
};
