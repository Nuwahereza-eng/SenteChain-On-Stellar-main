/**
 * Auth Service
 * Handles user authentication and registration
 */

const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const config = require('../config');
const { userRepository } = require('../repositories');
const walletService = require('./walletService');
const { ApiError } = require('../utils');

class AuthService {
    /**
     * Register a new user
     * @param {Object} data - Registration data (email/phone, password)
     * @returns {Object} - User and JWT token
     */
    async register(data) {
        const { email, phone, password } = data;

        // Check if user already exists
        const existingUser = await userRepository.findByEmailOrPhone(email, phone);
        if (existingUser) {
            throw ApiError.badRequest('User already exists with this email or phone');
        }

        // Generate Stellar wallet
        const wallet = walletService.generateWallet();

        // Hash password
        const passwordHash = await bcrypt.hash(password, 12);

        // Create user
        const user = await userRepository.create({
            email,
            phone,
            passwordHash,
            stellarPublicKey: wallet.publicKey,
            encryptedPrivateKey: wallet.encryptedPrivateKey,
        });

        // Fund testnet account (non-blocking)
        if (config.stellar.network === 'testnet') {
            walletService.fundTestnetAccount(wallet.publicKey).catch((err) => {
                console.error('Testnet funding failed:', err.message);
            });
        }

        // Generate JWT
        const token = this.generateToken(user);

        return {
            user: this.sanitizeUser(user),
            token,
        };
    }

    /**
     * Login user
     * @param {Object} data - Login credentials (email/phone, password)
     * @returns {Object} - User and JWT token
     */
    async login(data) {
        const { email, phone, password } = data;

        // Find user
        const user = await userRepository.findByEmailOrPhone(email, phone);
        if (!user) {
            throw ApiError.unauthorized('Invalid credentials');
        }

        // Verify password
        const isValidPassword = await bcrypt.compare(password, user.passwordHash);
        if (!isValidPassword) {
            throw ApiError.unauthorized('Invalid credentials');
        }

        // Generate JWT
        const token = this.generateToken(user);

        return {
            user: this.sanitizeUser(user),
            token,
        };
    }

    /**
     * Generate JWT token
     * @param {Object} user - User object
     * @returns {string} - JWT token
     */
    generateToken(user) {
        return jwt.sign(
            {
                userId: user.id,
                email: user.email,
                stellarPublicKey: user.stellarPublicKey,
            },
            config.jwt.secret,
            { expiresIn: config.jwt.expiresIn }
        );
    }

    /**
     * Remove sensitive fields from user object
     * @param {Object} user - User object
     * @returns {Object} - Sanitized user
     */
    sanitizeUser(user) {
        return {
            id: user.id,
            email: user.email,
            phone: user.phone,
            stellarPublicKey: user.stellarPublicKey,
            createdAt: user.createdAt,
        };
    }

    /**
     * Get user by ID
     * @param {string} userId - User ID
     * @returns {Object} - User object
     */
    async getUserById(userId) {
        const user = await userRepository.findById(userId);
        if (!user) {
            throw ApiError.notFound('User not found');
        }
        return this.sanitizeUser(user);
    }
}

module.exports = new AuthService();
