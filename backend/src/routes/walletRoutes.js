/**
 * Wallet Routes
 * /wallet endpoints
 */

const express = require('express');
const { walletController } = require('../controllers');
const { authenticate, validate, sendTokensRules } = require('../middleware');

const router = express.Router();

// All wallet routes require authentication
router.use(authenticate);

// GET /wallet/balance
router.get('/balance', walletController.getBalance);

// POST /wallet/send
router.post('/send', sendTokensRules, validate, walletController.sendTokens);

// GET /wallet/transactions
router.get('/transactions', walletController.getTransactions);

module.exports = router;
