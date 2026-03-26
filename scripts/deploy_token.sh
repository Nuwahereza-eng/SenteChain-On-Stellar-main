#!/bin/bash
# Deploy sUSDT Token Contract to Stellar Testnet
# Usage: ./deploy_token.sh [admin_address]

set -e

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
NC='\033[0m' # No Color

echo "=========================================="
echo "Deploying sUSDT Token Contract"
echo "=========================================="

# Check if soroban CLI is installed
if ! command -v stellar &> /dev/null; then
    echo -e "${RED}Error: stellar CLI not found${NC}"
    echo "Install with: cargo install stellar-cli"
    exit 1
fi

# Configuration
NETWORK="testnet"
CONTRACT_DIR="../contracts/soroban/token"
WASM_FILE="$CONTRACT_DIR/target/wasm32-unknown-unknown/release/sentchain_token.wasm"

# Admin address (use provided or generate new)
ADMIN_ADDRESS=${1:-$(stellar keys generate deployer --network $NETWORK 2>/dev/null && stellar keys address deployer)}

echo "Network: $NETWORK"
echo "Admin: $ADMIN_ADDRESS"

# Build the contract
echo ""
echo "Building contract..."
cd $CONTRACT_DIR
cargo build --target wasm32-unknown-unknown --release
cd -

# Optimize WASM (optional but recommended)
if command -v stellar contract optimize &> /dev/null; then
    echo "Optimizing WASM..."
    stellar contract optimize --wasm $WASM_FILE
fi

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
    --admin $ADMIN_ADDRESS

echo -e "${GREEN}Contract initialized!${NC}"

# Verify deployment
echo ""
echo "Verifying deployment..."
NAME=$(stellar contract invoke \
    --id $CONTRACT_ID \
    --network $NETWORK \
    -- \
    name)
SYMBOL=$(stellar contract invoke \
    --id $CONTRACT_ID \
    --network $NETWORK \
    -- \
    symbol)
DECIMALS=$(stellar contract invoke \
    --id $CONTRACT_ID \
    --network $NETWORK \
    -- \
    decimals)

echo "Token Name: $NAME"
echo "Token Symbol: $SYMBOL"
echo "Token Decimals: $DECIMALS"

# Save deployment info
echo ""
echo "=========================================="
echo "Deployment Summary"
echo "=========================================="
echo "Contract ID: $CONTRACT_ID"
echo "Admin: $ADMIN_ADDRESS"
echo ""
echo "Add to backend .env:"
echo "TOKEN_CONTRACT_ID=$CONTRACT_ID"
echo "=========================================="

# Write to file
echo "$CONTRACT_ID" > token_contract_id.txt
echo "Contract ID saved to token_contract_id.txt"
