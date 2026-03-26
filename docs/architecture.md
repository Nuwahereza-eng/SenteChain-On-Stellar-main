# SenteChain Architecture

## Overview

SenteChain MiniApp follows a clean architecture pattern with clear separation of concerns across three layers:

1. **Presentation Layer** (Frontend)
2. **Application Layer** (Backend)
3. **Infrastructure Layer** (Blockchain + Database)

```
┌─────────────────────────────────────────────────────────────┐
│                    PRESENTATION LAYER                        │
│                      (Next.js Frontend)                      │
│  ┌─────────┐  ┌─────────┐  ┌─────────┐  ┌─────────┐        │
│  │  Pages  │  │Components│  │Features │  │Services │        │
│  └────┬────┘  └────┬────┘  └────┬────┘  └────┬────┘        │
└───────┼────────────┼────────────┼────────────┼───────────────┘
        │            │            │            │
        └────────────┴────────────┴────────────┘
                           │
                           ▼
┌─────────────────────────────────────────────────────────────┐
│                    APPLICATION LAYER                         │
│                    (Express Backend)                         │
│  ┌───────────┐  ┌───────────┐  ┌─────────────┐             │
│  │Controllers│──│  Services │──│Repositories │             │
│  └───────────┘  └───────────┘  └─────────────┘             │
└──────────────────────┬──────────────────────────────────────┘
                       │
        ┌──────────────┴──────────────┐
        ▼                             ▼
┌───────────────────┐    ┌───────────────────────────────────┐
│    DATABASE       │    │         BLOCKCHAIN                 │
│   (PostgreSQL)    │    │    (Stellar + Soroban)            │
│                   │    │  ┌──────┐ ┌──────┐ ┌──────┐      │
│  ┌─────────────┐ │    │  │Token │ │Vault │ │Faucet│      │
│  │   Prisma    │ │    │  └──────┘ └──────┘ └──────┘      │
│  └─────────────┘ │    │                                   │
└───────────────────┘    └───────────────────────────────────┘
```

## Backend Architecture

### Directory Structure

```
backend/src/
├── config/          # Configuration management
├── controllers/     # HTTP request handlers
├── middleware/      # Express middleware
├── repositories/    # Database access layer
├── routes/          # API route definitions
├── services/        # Business logic layer
├── utils/           # Utility functions
├── app.js           # Express app configuration
└── server.js        # Server entry point
```

### Layer Responsibilities

#### Controllers
- Handle HTTP requests and responses
- Validate input (via middleware)
- Call appropriate service methods
- Format and return responses

```javascript
// Example: authController.js
const register = asyncHandler(async (req, res) => {
  const result = await authService.register(req.body);
  res.status(201).json({ success: true, data: result });
});
```

#### Services
- Contain business logic
- Orchestrate between repositories and external services
- Handle transaction management
- Enforce business rules

```javascript
// Example: authService.js
async register(data) {
  const wallet = walletService.generateWallet();
  const user = await userRepository.create({...});
  return { user, token: this.generateToken(user) };
}
```

#### Repositories
- Handle database operations
- Abstract Prisma queries
- Return data objects

```javascript
// Example: userRepository.js
async findByEmail(email) {
  return prisma.user.findUnique({ where: { email } });
}
```

### Data Flow

```
HTTP Request
     │
     ▼
┌─────────────┐
│   Router    │ ── Route matching
└──────┬──────┘
       │
       ▼
┌─────────────┐
│ Middleware  │ ── Auth, Validation
└──────┬──────┘
       │
       ▼
┌─────────────┐
│ Controller  │ ── Request handling
└──────┬──────┘
       │
       ▼
┌─────────────┐
│  Service    │ ── Business logic
└──────┬──────┘
       │
       ▼
┌─────────────┐
│ Repository  │ ── Data access
└──────┬──────┘
       │
       ▼
   Database
```

## Frontend Architecture

### Directory Structure

```
frontend/
├── app/              # Next.js App Router pages
├── components/       # Reusable UI components
├── features/         # Feature modules (hooks, context)
├── services/         # API client
└── styles/           # Global styles
```

### Component Hierarchy

```
Layout (layout.tsx)
│
├── AuthProvider (context)
│   │
│   ├── LoginPage
│   │   └── Login Form
│   │
│   ├── DashboardPage
│   │   ├── WalletCard
│   │   ├── QuickActions
│   │   └── NavBar
│   │
│   ├── SendPage
│   │   └── SendForm
│   │
│   ├── SavingsPage
│   │   └── SavingsVaultCard
│   │
│   └── FaucetPage
│       └── FaucetButton
```

### State Management

```
┌─────────────────────────────────────┐
│          AuthContext                │
│  (User, Token, Auth State)          │
└────────────┬────────────────────────┘
             │
     ┌───────┴───────┐
     ▼               ▼
┌────────────┐  ┌────────────┐
│ useWallet  │  │  useVault  │
│  (Balance) │  │ (Deposits) │
└────────────┘  └────────────┘
```

## Smart Contract Architecture

### Contract Interactions

```
┌──────────────────────────────────────────────────────────────┐
│                        TOKEN CONTRACT                         │
│                                                               │
│  Functions:                                                   │
│  - initialize(admin)                                          │
│  - mint(to, amount) [admin only]                             │
│  - transfer(from, to, amount)                                │
│  - balance(address)                                           │
│                                                               │
│  Storage:                                                     │
│  - Admin address                                              │
│  - Token metadata (name, symbol, decimals)                   │
│  - Balances mapping                                           │
└──────────────────────────────────────────────────────────────┘
             │                           │
             │ transfer                  │ transfer
             ▼                           ▼
┌─────────────────────────┐   ┌─────────────────────────┐
│     VAULT CONTRACT      │   │    FAUCET CONTRACT      │
│                         │   │                         │
│  Functions:             │   │  Functions:             │
│  - deposit(amount,time) │   │  - claim()              │
│  - withdraw(id)         │   │  - can_claim(address)   │
│  - get_deposits(owner)  │   │  - time_until_claim()   │
│                         │   │                         │
│  Storage:               │   │  Storage:               │
│  - Deposits mapping     │   │  - Last claim times     │
│  - Token contract ref   │   │  - Token contract ref   │
└─────────────────────────┘   └─────────────────────────┘
```

## Security Architecture

### Authentication Flow

```
┌──────────┐     ┌──────────┐     ┌──────────┐
│  Client  │────▶│  Server  │────▶│ Database │
└──────────┘     └──────────┘     └──────────┘
     │                │                │
     │ 1. Register    │                │
     │ (email/phone,  │                │
     │  password)     │                │
     │───────────────▶│                │
     │                │ 2. Hash pwd    │
     │                │ 3. Gen wallet  │
     │                │ 4. Encrypt key │
     │                │───────────────▶│
     │                │                │ 5. Store user
     │                │◀───────────────│
     │ 6. JWT token   │                │
     │◀───────────────│                │
     │                │                │
     │ 7. Subsequent  │                │
     │ requests       │                │
     │ (Bearer token) │                │
     │───────────────▶│                │
     │                │ 8. Verify JWT  │
     │                │ 9. Load user   │
     │ 10. Response   │                │
     │◀───────────────│                │
```

### Key Security Measures

1. **Password Hashing**: bcrypt with 12 rounds
2. **JWT Tokens**: Signed with secret, 7-day expiry
3. **Private Key Encryption**: AES-256-GCM
4. **Rate Limiting**: 100 requests per 15 minutes
5. **Input Validation**: express-validator on all endpoints
6. **CORS**: Configurable origin whitelist
7. **Helmet**: Security headers

## Database Schema

```
┌──────────────────────────────────────────────────────────────┐
│                          USERS                                │
├──────────────────────────────────────────────────────────────┤
│ id                    UUID PRIMARY KEY                        │
│ email                 VARCHAR UNIQUE                          │
│ phone                 VARCHAR UNIQUE                          │
│ password_hash         VARCHAR                                 │
│ stellar_public_key    VARCHAR UNIQUE                          │
│ encrypted_private_key VARCHAR                                 │
│ created_at            TIMESTAMP                               │
│ updated_at            TIMESTAMP                               │
└──────────────────────────────────────────────────────────────┘
                              │
         ┌────────────────────┼────────────────────┐
         │                    │                    │
         ▼                    ▼                    ▼
┌─────────────────┐  ┌─────────────────┐  ┌─────────────────┐
│ VAULT_DEPOSITS  │  │ FAUCET_CLAIMS   │  │  TRANSACTIONS   │
├─────────────────┤  ├─────────────────┤  ├─────────────────┤
│ id              │  │ id              │  │ id              │
│ user_id (FK)    │  │ user_id (FK)    │  │ from_user_id    │
│ amount          │  │ amount          │  │ to_user_id      │
│ unlock_time     │  │ tx_hash         │  │ from_address    │
│ withdrawn       │  │ claimed_at      │  │ to_address      │
│ tx_hash         │  └─────────────────┘  │ amount          │
│ created_at      │                       │ tx_hash         │
└─────────────────┘                       │ status          │
                                          │ created_at      │
                                          └─────────────────┘
```

## Deployment Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                     PRODUCTION SETUP                         │
├─────────────────────────────────────────────────────────────┤
│                                                              │
│  ┌──────────────┐     ┌──────────────┐     ┌─────────────┐ │
│  │   Vercel     │     │   Railway    │     │   Neon      │ │
│  │  (Frontend)  │────▶│  (Backend)   │────▶│ (Postgres)  │ │
│  └──────────────┘     └──────────────┘     └─────────────┘ │
│         │                    │                              │
│         │                    │                              │
│         └────────────────────┼──────────────────────────────│
│                              │                              │
│                              ▼                              │
│                    ┌──────────────────┐                     │
│                    │  Stellar Testnet │                     │
│                    │    (Horizon)     │                     │
│                    │                  │                     │
│                    │ ┌──────────────┐ │                     │
│                    │ │   Soroban    │ │                     │
│                    │ │  Contracts   │ │                     │
│                    │ └──────────────┘ │                     │
│                    └──────────────────┘                     │
│                                                              │
└─────────────────────────────────────────────────────────────┘
```

## Future Considerations

1. **Mainnet Migration**: Switch network configuration
2. **Real Stablecoin**: Integrate with USDC on Stellar
3. **Mobile App**: React Native with shared logic
4. **Multi-sig Wallets**: For institutional users
5. **KYC Integration**: For regulatory compliance
6. **Analytics**: Transaction monitoring and reporting
