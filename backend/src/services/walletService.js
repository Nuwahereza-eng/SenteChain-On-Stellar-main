/**
 * Wallet Service
 * Handles Stellar wallet operations
 */

const StellarSdk = require('@stellar/stellar-sdk');
const config = require('../config');
const { encrypt, decrypt } = require('../utils/encryption');

class WalletService {
    constructor() {
        this.server = new StellarSdk.Horizon.Server(config.stellar.horizonUrl);
        this.networkPassphrase = config.stellar.networkPassphrase;
    }

    /**
     * Generate a new Stellar keypair
     * @returns {Object} - Public key and encrypted private key
     */
    generateWallet() {
        const keypair = StellarSdk.Keypair.random();

        return {
            publicKey: keypair.publicKey(),
            encryptedPrivateKey: encrypt(keypair.secret()),
        };
    }

    /**
     * Get keypair from encrypted secret
     * @param {string} encryptedSecret - Encrypted private key
     * @returns {StellarSdk.Keypair}
     */
    getKeypair(encryptedSecret) {
        const secret = decrypt(encryptedSecret);
        return StellarSdk.Keypair.fromSecret(secret);
    }

    /**
     * Fund account on testnet using friendbot
     * @param {string} publicKey - Stellar public key
     */
    async fundTestnetAccount(publicKey) {
        if (config.stellar.network !== 'testnet') {
            throw new Error('Friendbot only available on testnet');
        }

        const response = await fetch(
            `https://friendbot.stellar.org?addr=${encodeURIComponent(publicKey)}`
        );

        if (!response.ok) {
            throw new Error('Failed to fund testnet account');
        }

        return response.json();
    }

    /**
     * Get account balance
     * @param {string} publicKey - Stellar public key
     * @returns {Object} - Account balances
     */
    async getBalance(publicKey) {
        try {
            const account = await this.server.loadAccount(publicKey);

            // Extract balances
            const balances = account.balances.map((b) => ({
                asset: b.asset_type === 'native' ? 'XLM' : `${b.asset_code}:${b.asset_issuer}`,
                balance: b.balance,
            }));

            return { balances };
        } catch (error) {
            if (error.response?.status === 404) {
                return { balances: [], accountExists: false };
            }
            throw error;
        }
    }

    /**
     * Send native XLM tokens
     * @param {string} encryptedSecret - Sender's encrypted private key
     * @param {string} destination - Recipient's public key
     * @param {string} amount - Amount to send
     * @returns {Object} - Transaction result
     */
    async sendXLM(encryptedSecret, destination, amount) {
        const keypair = this.getKeypair(encryptedSecret);
        const account = await this.server.loadAccount(keypair.publicKey());

        const transaction = new StellarSdk.TransactionBuilder(account, {
            fee: StellarSdk.BASE_FEE,
            networkPassphrase: this.networkPassphrase,
        })
            .addOperation(
                StellarSdk.Operation.payment({
                    destination,
                    asset: StellarSdk.Asset.native(),
                    amount: amount.toString(),
                })
            )
            .setTimeout(30)
            .build();

        transaction.sign(keypair);

        const result = await this.server.submitTransaction(transaction);
        return {
            txHash: result.hash,
            successful: result.successful,
        };
    }

    /**
     * Check if an account exists
     * @param {string} publicKey - Stellar public key
     * @returns {boolean}
     */
    async accountExists(publicKey) {
        try {
            await this.server.loadAccount(publicKey);
            return true;
        } catch (error) {
            return false;
        }
    }

    /**
     * Validate Stellar public key format
     * @param {string} publicKey - Key to validate
     * @returns {boolean}
     */
    isValidPublicKey(publicKey) {
        try {
            StellarSdk.Keypair.fromPublicKey(publicKey);
            return true;
        } catch {
            return false;
        }
    }
}

module.exports = new WalletService();
