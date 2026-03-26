/**
 * Vault Repository
 * Database operations for VaultDeposit model
 */

const prisma = require('../config/database');

class VaultRepository {
    /**
     * Create a new vault deposit
     */
    async createDeposit(data) {
        return prisma.vaultDeposit.create({
            data: {
                userId: data.userId,
                amount: data.amount,
                unlockTime: data.unlockTime,
                txHash: data.txHash,
            },
        });
    }

    /**
     * Get all deposits for a user
     */
    async findByUserId(userId) {
        return prisma.vaultDeposit.findMany({
            where: { userId },
            orderBy: { createdAt: 'desc' },
        });
    }

    /**
     * Get active (not withdrawn) deposits for a user
     */
    async findActiveByUserId(userId) {
        return prisma.vaultDeposit.findMany({
            where: {
                userId,
                withdrawn: false,
            },
            orderBy: { unlockTime: 'asc' },
        });
    }

    /**
     * Get withdrawable deposits (unlocked and not withdrawn)
     */
    async findWithdrawable(userId) {
        return prisma.vaultDeposit.findMany({
            where: {
                userId,
                withdrawn: false,
                unlockTime: { lte: new Date() },
            },
        });
    }

    /**
     * Get deposit by ID
     */
    async findById(id) {
        return prisma.vaultDeposit.findUnique({
            where: { id },
        });
    }

    /**
     * Mark deposit as withdrawn
     */
    async markWithdrawn(id, txHash) {
        return prisma.vaultDeposit.update({
            where: { id },
            data: {
                withdrawn: true,
                txHash,
            },
        });
    }

    /**
     * Get total locked amount for a user
     */
    async getTotalLocked(userId) {
        const result = await prisma.vaultDeposit.aggregate({
            where: {
                userId,
                withdrawn: false,
            },
            _sum: { amount: true },
        });
        return result._sum.amount || BigInt(0);
    }
}

module.exports = new VaultRepository();
