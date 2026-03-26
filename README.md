# SenteChain MiniApp

A mobile-first Web3 financial inclusion platform for Uganda built on the Stellar blockchain using Soroban smart contracts.

## Overview

SenteChain enables non-technical users to send, receive, and save stablecoins without needing to understand crypto wallets. Wallets are automatically generated during signup.

### Features

- **User Registration**: Email or phone-based registration with automatic Stellar wallet generation
- **Token Transfers**: Send and receive sUSDT (mock stablecoin)
- **Savings Vault**: Time-locked deposits for savings
- **Daily Faucet**: Claim 100 tokens every 24 hours

## Tech Stack

| Layer | Technology |
|-------|------------|
| Frontend | Next.js 15, React 19, TailwindCSS |
| Backend | Node.js, Express, JWT |
| Blockchain | Stellar, Soroban (Rust) |
| Database | PostgreSQL, Prisma ORM |

## Project Structure

```
sentchain-miniapp/
├── backend/           # Express API server
├── frontend/          # Next.js application
├── contracts/         # Soroban smart contracts
├── scripts/           # Deployment scripts
├── database/          # Prisma schema
└── docs/              # Documentation
```

## Quick Start

### Prerequisites

- Node.js 18+
- PostgreSQL 14+
- Rust & Soroban CLI
- Stellar CLI

### Backend Setup

```bash
cd backend
npm install
cp .env.example .env
# Configure your .env file
npx prisma migrate dev
npm run dev
```

### Frontend Setup

```bash
cd frontend
npm install
cp .env.example .env.local
npm run dev
```

### Smart Contracts

```bash
cd contracts/soroban
# Build contracts
cargo build --release

# Deploy to testnet
cd ../../scripts
./deploy_token.sh
./deploy_vault.sh
./deploy_faucet.sh
```

## Environment Variables

### Backend (.env)

```env
DATABASE_URL=postgresql://user:password@localhost:5432/sentchain
JWT_SECRET=your-secret-key
STELLAR_NETWORK=testnet
STELLAR_HORIZON_URL=https://horizon-testnet.stellar.org
ENCRYPTION_KEY=your-32-byte-encryption-key
```

### Frontend (.env.local)

```env
NEXT_PUBLIC_API_URL=http://localhost:3001
NEXT_PUBLIC_STELLAR_NETWORK=testnet
```

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /auth/register | Register new user |
| POST | /auth/login | User login |
| GET | /wallet/balance | Get token balance |
| POST | /wallet/send | Send tokens |
| POST | /vault/deposit | Deposit to vault |
| POST | /vault/withdraw | Withdraw from vault |
| POST | /faucet/claim | Claim daily tokens |

## Smart Contracts

1. **Token Contract**: ERC20-like sUSDT token with 6 decimals
2. **Vault Contract**: Time-locked savings deposits
3. **Faucet Contract**: Daily token distribution (100 tokens/24h)

## Architecture

This project follows clean architecture principles:

- **Controllers**: Handle HTTP requests/responses
- **Services**: Business logic layer
- **Repositories**: Database operations
- **Middleware**: Auth, validation, error handling

## Security

- JWT-based authentication
- Encrypted private key storage
- Input validation on all endpoints
- Rate limiting on sensitive operations

## Testing

```bash
# Backend tests
cd backend && npm test

# Frontend tests
cd frontend && npm test

# Contract tests
cd contracts/soroban && cargo test
```

## License

MIT License

## Contributing

1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Push to the branch
5. Open a Pull Request
