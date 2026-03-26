/**
 * Faucet Routes
 * /faucet endpoints
 */

const express = require('express');
const { faucetController } = require('../controllers');
const { authenticate } = require('../middleware');

const router = express.Router();

// All faucet routes require authentication
router.use(authenticate);

// GET /faucet/status
router.get('/status', faucetController.getStatus);

// POST /faucet/claim
router.post('/claim', faucetController.claim);

module.exports = router;
