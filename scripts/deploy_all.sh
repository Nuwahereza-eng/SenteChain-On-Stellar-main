#!/bin/bash
# Deploy all SenteChain contracts to Stellar Testnet
# Usage: ./deploy_all.sh

set -e

echo "=========================================="
echo "SenteChain Full Deployment"
echo "=========================================="

# Change to scripts directory
cd "$(dirname "$0")"

# Make scripts executable
chmod +x deploy_token.sh deploy_vault.sh deploy_faucet.sh

# Deploy in order
echo ""
echo "Step 1: Deploying Token Contract..."
./deploy_token.sh

echo ""
echo "Step 2: Deploying Vault Contract..."
./deploy_vault.sh

echo ""
echo "Step 3: Deploying Faucet Contract..."
./deploy_faucet.sh

echo ""
echo "=========================================="
echo "All Contracts Deployed Successfully!"
echo "=========================================="
echo ""
echo "Contract IDs:"
echo "  Token:  $(cat token_contract_id.txt)"
echo "  Vault:  $(cat vault_contract_id.txt)"
echo "  Faucet: $(cat faucet_contract_id.txt)"
echo ""
echo "Update your backend .env file with these values."
echo "=========================================="
