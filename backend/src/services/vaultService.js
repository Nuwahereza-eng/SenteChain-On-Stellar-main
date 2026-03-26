/**
 * Vault Service
 * Handles time-locked savings vault operations
 */

const config = require('../config');
const { userRepository, vaultRepository } = require('../repositories');
const { ApiError } = require('../utils');

class VaultService {
    /**
     * Deposit tokens into the savings vault
     * @param {string} userId - User ID
     * @param {number} amount - Amount to deposit
     * @param {number} lockDays - Number of days to lock
     * @returns {Object} - Deposit result
     */
    async deposit(userId, amount, lockDays) {
        const user = await userRepository.findById(userId);
        if (!user) {
            throw ApiError.notFound('User not found');
        }

        // Calculate unlock time
        const unlockTime = new Date();
        unlockTime.setDate(unlockTime.getDate() + lockDays);

        // Convert amount to smallest unit (6 decimals)
        const amountSmallest = BigInt(Math.floor(amount * 1_000_000));

        // In production, this would:
        // 1. Call Soroban vault contract to lock tokens
        // 2. Get transaction hash from blockchain

        // Create deposit record
        const deposit = await vaultRepository.createDeposit({
            userId,
            amount: amountSmallest,
            unlockTime,
            txHash: null, // Would be from Soroban contract
        });

        return {
            depositId: deposit.id,
            amount: amount.toString(),
            unlockTime: deposit.unlockTime,
            lockDays,
            status: 'locked',
        };
    }

    /**
     * Get all vault deposits for a user
     * @param {string} userId - User ID
     * @returns {Object} - Vault status and deposits
     */
    async getVaultStatus(userId) {
        const deposits = await vaultRepository.findActiveByUserId(userId);
        const totalLocked = await vaultRepository.getTotalLocked(userId);

        const now = new Date();

        return {
            totalLocked: (Number(totalLocked) / 1_000_000).toString(),
            deposits: deposits.map((d) => ({
                id: d.id,
                amount: (Number(d.amount) / 1_000_000).toString(),
                unlockTime: d.unlockTime,
                isUnlocked: d.unlockTime <= now,
                timeRemaining: d.unlockTime > now
                    ? Math.ceil((d.unlockTime - now) / (1000 * 60 * 60 * 24))
                    : 0,
                createdAt: d.createdAt,
            })),
        };
    }

    /**
     * Withdraw unlocked tokens from vault
     * @param {string} userId - User ID
     * @param {string} depositId - Deposit ID to withdraw
     * @returns {Object} - Withdrawal result
     */
    async withdraw(userId, depositId) {
        const deposit = await vaultRepository.findById(depositId);

        if (!deposit) {
            throw ApiError.notFound('Deposit not found');
        }

        if (deposit.userId !== userId) {
            throw ApiError.forbidden('Not authorized to withdraw this deposit');
        }

        if (deposit.withdrawn) {
            throw ApiError.badRequest('Deposit already withdrawn');
        }

        if (deposit.unlockTime > new Date()) {
            const daysRemaining = Math.ceil(
                (deposit.unlockTime - new Date()) / (1000 * 60 * 60 * 24)
            );
            throw ApiError.badRequest(
                `Deposit still locked. ${daysRemaining} days remaining.`
            );
        }

        // In production, this would:
        // 1. Call Soroban vault contract to release tokens
        // 2. Get transaction hash from blockchain

        // Mark as withdrawn
        await vaultRepository.markWithdrawn(depositId, null);

        return {
            depositId,
            amount: (Number(deposit.amount) / 1_000_000).toString(),
            status: 'withdrawn',
        };
    }

    /**
     * Get withdrawable deposits
     * @param {string} userId - User ID
     * @returns {Array} - Withdrawable deposits
     */
    async getWithdrawable(userId) {
        const deposits = await vaultRepository.findWithdrawable(userId);

        return deposits.map((d) => ({
            id: d.id,
            amount: (Number(d.amount) / 1_000_000).toString(),
            unlockTime: d.unlockTime,
        }));
    }
}

module.exports = new VaultService();
