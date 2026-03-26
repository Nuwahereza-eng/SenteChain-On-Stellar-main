/**
 * Vault Routes
 * /vault endpoints
 */

const express = require('express');
const { vaultController } = require('../controllers');
const { authenticate, validate, depositRules } = require('../middleware');

const router = express.Router();

// All vault routes require authentication
router.use(authenticate);

// GET /vault/status
router.get('/status', vaultController.getStatus);

// POST /vault/deposit
router.post('/deposit', depositRules, validate, vaultController.deposit);

// POST /vault/withdraw
router.post('/withdraw', vaultController.withdraw);

// GET /vault/withdrawable
router.get('/withdrawable', vaultController.getWithdrawable);

module.exports = router;
