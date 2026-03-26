/**
 * Transaction Repository
 * Database operations for Transaction model
 */

const prisma = require('../config/database');

class TransactionRepository {
    /**
     * Create a new transaction record
     */
    async create(data) {
        return prisma.transaction.create({
            data: {
                fromUserId: data.fromUserId,
                toUserId: data.toUserId,
                fromAddress: data.fromAddress,
                toAddress: data.toAddress,
                amount: data.amount,
                txHash: data.txHash,
                status: data.status || 'pending',
            },
        });
    }

    /**
     * Update transaction status
     */
    async updateStatus(id, status, txHash = null) {
        return prisma.transaction.update({
            where: { id },
            data: {
                status,
                ...(txHash && { txHash }),
            },
        });
    }

    /**
     * Get transactions for a user (sent or received)
     */
    async findByUserId(userId, limit = 20) {
        return prisma.transaction.findMany({
            where: {
                OR: [{ fromUserId: userId }, { toUserId: userId }],
            },
            orderBy: { createdAt: 'desc' },
            take: limit,
        });
    }

    /**
     * Get transaction by ID
     */
    async findById(id) {
        return prisma.transaction.findUnique({
            where: { id },
        });
    }
}

module.exports = new TransactionRepository();
