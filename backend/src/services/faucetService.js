/**
 * Faucet Service
 * Handles daily token claims from faucet
 */

const config = require('../config');
const { userRepository, faucetRepository } = require('../repositories');
const { ApiError } = require('../utils');

class FaucetService {
    /**
     * Claim tokens from faucet
     * @param {string} userId - User ID
     * @returns {Object} - Claim result
     */
    async claim(userId) {
        const user = await userRepository.findById(userId);
        if (!user) {
            throw ApiError.notFound('User not found');
        }

        // Check if user can claim
        const { canClaim, nextClaimAt } = await faucetRepository.canClaim(
            userId,
            config.faucet.cooldownHours
        );

        if (!canClaim) {
            const hoursRemaining = Math.ceil(
                (nextClaimAt - new Date()) / (1000 * 60 * 60)
            );
            throw ApiError.tooManyRequests(
                `Please wait ${hoursRemaining} hours before claiming again`
            );
        }

        // In production, this would:
        // 1. Call Soroban faucet contract
        // 2. Get transaction hash from blockchain

        // Record the claim
        const claim = await faucetRepository.createClaim({
            userId,
            amount: BigInt(config.faucet.amount),
            txHash: null, // Would be from Soroban contract
        });

        const amountTokens = config.faucet.amount / 1_000_000;

        return {
            claimId: claim.id,
            amount: amountTokens.toString(),
            claimedAt: claim.claimedAt,
            nextClaimAt: new Date(
                claim.claimedAt.getTime() + config.faucet.cooldownHours * 60 * 60 * 1000
            ),
        };
    }

    /**
     * Get faucet status for a user
     * @param {string} userId - User ID
     * @returns {Object} - Faucet status
     */
    async getStatus(userId) {
        const user = await userRepository.findById(userId);
        if (!user) {
            throw ApiError.notFound('User not found');
        }

        const { canClaim, nextClaimAt, lastClaimAt } = await faucetRepository.canClaim(
            userId,
            config.faucet.cooldownHours
        );

        const claims = await faucetRepository.findByUserId(userId);
        const totalClaimed = claims.reduce(
            (sum, c) => sum + Number(c.amount),
            0
        );

        return {
            canClaim,
            nextClaimAt,
            lastClaimAt,
            claimAmount: (config.faucet.amount / 1_000_000).toString(),
            totalClaimed: (totalClaimed / 1_000_000).toString(),
            claimCount: claims.length,
        };
    }
}

module.exports = new FaucetService();
