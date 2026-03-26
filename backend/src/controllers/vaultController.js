/**
 * Vault Controller
 * Handles savings vault HTTP requests
 */

const { vaultService } = require('../services');
const { asyncHandler } = require('../utils');

/**
 * Get vault status
 * GET /vault/status
 */
const getStatus = asyncHandler(async (req, res) => {
    const status = await vaultService.getVaultStatus(req.user.id);

    res.json({
        success: true,
        data: status,
    });
});

/**
 * Deposit tokens into vault
 * POST /vault/deposit
 */
const deposit = asyncHandler(async (req, res) => {
    const { amount, lockDays } = req.body;

    const result = await vaultService.deposit(
        req.user.id,
        parseFloat(amount),
        parseInt(lockDays)
    );

    res.status(201).json({
        success: true,
        message: 'Deposit successful',
        data: result,
    });
});

/**
 * Withdraw from vault
 * POST /vault/withdraw
 */
const withdraw = asyncHandler(async (req, res) => {
    const { depositId } = req.body;

    const result = await vaultService.withdraw(req.user.id, depositId);

    res.json({
        success: true,
        message: 'Withdrawal successful',
        data: result,
    });
});

/**
 * Get withdrawable deposits
 * GET /vault/withdrawable
 */
const getWithdrawable = asyncHandler(async (req, res) => {
    const deposits = await vaultService.getWithdrawable(req.user.id);

    res.json({
        success: true,
        data: { deposits },
    });
});

module.exports = {
    getStatus,
    deposit,
    withdraw,
    getWithdrawable,
};
