/**
 * Faucet Controller
 * Handles faucet HTTP requests
 */

const { faucetService } = require('../services');
const { asyncHandler } = require('../utils');

/**
 * Get faucet status
 * GET /faucet/status
 */
const getStatus = asyncHandler(async (req, res) => {
    const status = await faucetService.getStatus(req.user.id);

    res.json({
        success: true,
        data: status,
    });
});

/**
 * Claim tokens from faucet
 * POST /faucet/claim
 */
const claim = asyncHandler(async (req, res) => {
    const result = await faucetService.claim(req.user.id);

    res.status(201).json({
        success: true,
        message: 'Claim successful',
        data: result,
    });
});

module.exports = {
    getStatus,
    claim,
};
