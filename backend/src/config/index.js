/**
 * Application configuration
 * Centralized config management from environment variables
 */

require('dotenv').config();

const config = {
    // Server
    port: process.env.PORT || 3001,
    nodeEnv: process.env.NODE_ENV || 'development',

    // JWT
    jwt: {
        secret: process.env.JWT_SECRET,
        expiresIn: process.env.JWT_EXPIRES_IN || '7d',
    },

    // Stellar
    stellar: {
        network: process.env.STELLAR_NETWORK || 'testnet',
        horizonUrl: process.env.STELLAR_HORIZON_URL || 'https://horizon-testnet.stellar.org',
        networkPassphrase: process.env.STELLAR_NETWORK_PASSPHRASE || 'Test SDF Network ; September 2015',
    },

    // Contract IDs
    contracts: {
        tokenId: process.env.TOKEN_CONTRACT_ID,
        vaultId: process.env.VAULT_CONTRACT_ID,
        faucetId: process.env.FAUCET_CONTRACT_ID,
    },

    // Encryption
    encryptionKey: process.env.ENCRYPTION_KEY,

    // Faucet settings
    faucet: {
        amount: 100_000_000, // 100 tokens with 6 decimals
        cooldownHours: 24,
    },
};

// Validate required config
const requiredConfigs = ['jwt.secret', 'encryptionKey'];
for (const key of requiredConfigs) {
    const value = key.split('.').reduce((obj, k) => obj?.[k], config);
    if (!value && config.nodeEnv === 'production') {
        throw new Error(`Missing required config: ${key}`);
    }
}

module.exports = config;
