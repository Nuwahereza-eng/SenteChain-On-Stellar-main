#!/bin/bash
# Deploy Savings Vault Contract to Stellar Testnet
# Usage: ./deploy_vault.sh [admin_address] [token_contract_id]

set -e

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
NC='\033[0m' # No Color

echo "=========================================="
echo "Deploying Savings Vault Contract"
echo "=========================================="

# Check if soroban CLI is installed
if ! command -v stellar &> /dev/null; then
    echo -e "${RED}Error: stellar CLI not found${NC}"
    echo "Install with: cargo install stellar-cli"
    exit 1
fi

# Configuration
NETWORK="testnet"
CONTRACT_DIR="../contracts/soroban/vault"
WASM_FILE="$CONTRACT_DIR/target/wasm32-unknown-unknown/release/sentchain_vault.wasm"

# Get token contract ID
TOKEN_CONTRACT_ID=${2:-$(cat token_contract_id.txt 2>/dev/null)}
if [ -z "$TOKEN_CONTRACT_ID" ]; then
    echo -e "${RED}Error: Token contract ID required${NC}"
    echo "Deploy token contract first or provide ID as second argument"
    exit 1
fi

# Admin address
ADMIN_ADDRESS=${1:-$(stellar keys address deployer)}

echo "Network: $NETWORK"
echo "Admin: $ADMIN_ADDRESS"
echo "Token Contract: $TOKEN_CONTRACT_ID"

# Build the contract
echo ""
echo "Building contract..."
cd $CONTRACT_DIR
cargo build --target wasm32-unknown-unknown --release
cd -

# Deploy the contract
echo ""
echo "Deploying contract..."
CONTRACT_ID=$(stellar contract deploy \
    --wasm $WASM_FILE \
    --network $NETWORK \
    --source deployer)

echo -e "${GREEN}Contract deployed!${NC}"
echo "Contract ID: $CONTRACT_ID"

# Initialize the contract
echo ""
echo "Initializing contract..."
stellar contract invoke \
    --id $CONTRACT_ID \
    --network $NETWORK \
    --source deployer \
    -- \
    initialize \
    --admin $ADMIN_ADDRESS \
    --token_contract $TOKEN_CONTRACT_ID

echo -e "${GREEN}Contract initialized!${NC}"

# Save deployment info
echo ""
echo "=========================================="
echo "Deployment Summary"
echo "=========================================="
echo "Contract ID: $CONTRACT_ID"
echo "Token Contract: $TOKEN_CONTRACT_ID"
echo ""
echo "Add to backend .env:"
echo "VAULT_CONTRACT_ID=$CONTRACT_ID"
echo "=========================================="

# Write to file
echo "$CONTRACT_ID" > vault_contract_id.txt
echo "Contract ID saved to vault_contract_id.txt"
