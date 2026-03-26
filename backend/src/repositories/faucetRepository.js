/**
 * Faucet Repository
 * Database operations for FaucetClaim model
 */

const prisma = require('../config/database');

class FaucetRepository {
    /**
     * Create a new faucet claim
     */
    async createClaim(data) {
        return prisma.faucetClaim.create({
            data: {
                userId: data.userId,
                amount: data.amount,
                txHash: data.txHash,
            },
        });
    }

    /**
     * Get last claim for a user
     */
    async getLastClaim(userId) {
        return prisma.faucetClaim.findFirst({
            where: { userId },
            orderBy: { claimedAt: 'desc' },
        });
    }

    /**
     * Get all claims for a user
     */
    async findByUserId(userId) {
        return prisma.faucetClaim.findMany({
            where: { userId },
            orderBy: { claimedAt: 'desc' },
        });
    }

    /**
     * Check if user can claim (24 hour cooldown)
     */
    async canClaim(userId, cooldownHours = 24) {
        const lastClaim = await this.getLastClaim(userId);

        if (!lastClaim) {
            return { canClaim: true, nextClaimAt: null };
        }

        const cooldownMs = cooldownHours * 60 * 60 * 1000;
        const nextClaimAt = new Date(lastClaim.claimedAt.getTime() + cooldownMs);
        const canClaim = new Date() >= nextClaimAt;

        return {
            canClaim,
            nextClaimAt: canClaim ? null : nextClaimAt,
            lastClaimAt: lastClaim.claimedAt,
        };
    }
}

module.exports = new FaucetRepository();
