/**
 * Token Service
 * Handles sUSDT token operations on Soroban
 */

const config = require('../config');
const { userRepository, transactionRepository } = require('../repositories');
const walletService = require('./walletService');
const { ApiError } = require('../utils');

class TokenService {
    /**
     * Get token balance for a user
     * @param {string} userId - User ID
     * @returns {Object} - Token balance
     */
    async getBalance(userId) {
        const user = await userRepository.findById(userId);
        if (!user) {
            throw ApiError.notFound('User not found');
        }

        // Get Stellar account balances
        const { balances, accountExists } = await walletService.getBalance(
            user.stellarPublicKey
        );

        // For now, return XLM balance and mock sUSDT
        // In production, this would call the Soroban contract
        const xlmBalance = balances.find((b) => b.asset === 'XLM');

        return {
            stellarPublicKey: user.stellarPublicKey,
            accountExists: accountExists !== false,
            balances: {
                XLM: xlmBalance?.balance || '0',
                sUSDT: '0', // Would call Soroban contract in production
            },
        };
    }

    /**
     * Send tokens to another address
     * @param {string} userId - Sender's user ID
     * @param {string} toAddress - Recipient's Stellar address
     * @param {number} amount - Amount to send
     * @returns {Object} - Transaction result
     */
    async sendTokens(userId, toAddress, amount) {
        const sender = await userRepository.findById(userId);
        if (!sender) {
            throw ApiError.notFound('Sender not found');
        }

        // Validate recipient address
        if (!walletService.isValidPublicKey(toAddress)) {
            throw ApiError.badRequest('Invalid recipient address');
        }

        // Check if recipient is a registered user
        const recipient = await userRepository.findByPublicKey(toAddress);

        // Convert amount to smallest unit (6 decimals)
        const amountSmallest = BigInt(Math.floor(amount * 1_000_000));

        // Create pending transaction record
        const transaction = await transactionRepository.create({
            fromUserId: sender.id,
            toUserId: recipient?.id,
            fromAddress: sender.stellarPublicKey,
            toAddress,
            amount: amountSmallest,
            status: 'pending',
        });

        try {
            // For demo, send XLM instead of sUSDT
            // In production, this would invoke the Soroban token contract
            const result = await walletService.sendXLM(
                sender.encryptedPrivateKey,
                toAddress,
                amount.toString()
            );

            // Update transaction status
            await transactionRepository.updateStatus(
                transaction.id,
                'completed',
                result.txHash
            );

            return {
                transactionId: transaction.id,
                txHash: result.txHash,
                from: sender.stellarPublicKey,
                to: toAddress,
                amount: amount.toString(),
                status: 'completed',
            };
        } catch (error) {
            // Mark transaction as failed
            await transactionRepository.updateStatus(transaction.id, 'failed');
            throw ApiError.badRequest(`Transfer failed: ${error.message}`);
        }
    }

    /**
     * Get transaction history for a user
     * @param {string} userId - User ID
     * @param {number} limit - Max transactions to return
     * @returns {Array} - Transaction history
     */
    async getTransactionHistory(userId, limit = 20) {
        const transactions = await transactionRepository.findByUserId(userId, limit);

        return transactions.map((tx) => ({
            id: tx.id,
            type: tx.fromUserId === userId ? 'sent' : 'received',
            fromAddress: tx.fromAddress,
            toAddress: tx.toAddress,
            amount: (Number(tx.amount) / 1_000_000).toString(),
            txHash: tx.txHash,
            status: tx.status,
            createdAt: tx.createdAt,
        }));
    }
}

module.exports = new TokenService();
