/**
 * User Repository
 * Database operations for User model
 */

const prisma = require('../config/database');

class UserRepository {
    /**
     * Create a new user
     */
    async create(data) {
        return prisma.user.create({
            data: {
                email: data.email,
                phone: data.phone,
                passwordHash: data.passwordHash,
                stellarPublicKey: data.stellarPublicKey,
                encryptedPrivateKey: data.encryptedPrivateKey,
            },
        });
    }

    /**
     * Find user by ID
     */
    async findById(id) {
        return prisma.user.findUnique({
            where: { id },
        });
    }

    /**
     * Find user by email
     */
    async findByEmail(email) {
        return prisma.user.findUnique({
            where: { email },
        });
    }

    /**
     * Find user by phone
     */
    async findByPhone(phone) {
        return prisma.user.findUnique({
            where: { phone },
        });
    }

    /**
     * Find user by Stellar public key
     */
    async findByPublicKey(stellarPublicKey) {
        return prisma.user.findUnique({
            where: { stellarPublicKey },
        });
    }

    /**
     * Find user by email or phone
     */
    async findByEmailOrPhone(email, phone) {
        return prisma.user.findFirst({
            where: {
                OR: [
                    ...(email ? [{ email }] : []),
                    ...(phone ? [{ phone }] : []),
                ],
            },
        });
    }

    /**
     * Update user
     */
    async update(id, data) {
        return prisma.user.update({
            where: { id },
            data,
        });
    }
}

module.exports = new UserRepository();
