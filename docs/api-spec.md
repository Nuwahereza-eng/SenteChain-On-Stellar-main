# SenteChain API Specification

## Base URL

- Development: `http://localhost:3001`
- Production: `https://api.sentechain.app`

## Authentication

All protected endpoints require a JWT Bearer token in the Authorization header:

```
Authorization: Bearer <token>
```

---

## Endpoints

### Authentication

#### Register User

Creates a new user account with an automatically generated Stellar wallet.

```
POST /auth/register
```

**Request Body:**
```json
{
  "email": "user@example.com",   // Optional if phone provided
  "phone": "+256700000000",      // Optional if email provided
  "password": "securepassword"   // Min 6 characters
}
```

**Success Response (201):**
```json
{
  "success": true,
  "message": "Registration successful",
  "data": {
    "user": {
      "id": "uuid",
      "email": "user@example.com",
      "phone": null,
      "stellarPublicKey": "GXXX...XXX",
      "createdAt": "2024-01-01T00:00:00.000Z"
    },
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

**Error Response (400):**
```json
{
  "success": false,
  "message": "User already exists with this email or phone"
}
```

---

#### Login User

Authenticate an existing user.

```
POST /auth/login
```

**Request Body:**
```json
{
  "email": "user@example.com",
  "password": "securepassword"
}
```

**Success Response (200):**
```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "user": {
      "id": "uuid",
      "email": "user@example.com",
      "stellarPublicKey": "GXXX...XXX",
      "createdAt": "2024-01-01T00:00:00.000Z"
    },
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

**Error Response (401):**
```json
{
  "success": false,
  "message": "Invalid credentials"
}
```

---

#### Get Profile

Get the current user's profile.

```
GET /auth/me
Authorization: Bearer <token>
```

**Success Response (200):**
```json
{
  "success": true,
  "data": {
    "user": {
      "id": "uuid",
      "email": "user@example.com",
      "phone": null,
      "stellarPublicKey": "GXXX...XXX",
      "createdAt": "2024-01-01T00:00:00.000Z"
    }
  }
}
```

---

### Wallet

#### Get Balance

Get the user's wallet balance.

```
GET /wallet/balance
Authorization: Bearer <token>
```

**Success Response (200):**
```json
{
  "success": true,
  "data": {
    "stellarPublicKey": "GXXX...XXX",
    "accountExists": true,
    "balances": {
      "XLM": "100.0000000",
      "sUSDT": "500.000000"
    }
  }
}
```

---

#### Send Tokens

Transfer tokens to another Stellar address.

```
POST /wallet/send
Authorization: Bearer <token>
```

**Request Body:**
```json
{
  "toAddress": "GXXX...XXX",  // 56 character Stellar address
  "amount": 100.50           // Amount to send
}
```

**Success Response (200):**
```json
{
  "success": true,
  "message": "Transfer successful",
  "data": {
    "transactionId": "uuid",
    "txHash": "abc123...",
    "from": "GXXX...XXX",
    "to": "GYYY...YYY",
    "amount": "100.50",
    "status": "completed"
  }
}
```

**Error Response (400):**
```json
{
  "success": false,
  "message": "Insufficient balance"
}
```

---

#### Get Transaction History

Get the user's transaction history.

```
GET /wallet/transactions?limit=20
Authorization: Bearer <token>
```

**Query Parameters:**
| Parameter | Type | Default | Description |
|-----------|------|---------|-------------|
| limit | number | 20 | Max transactions to return |

**Success Response (200):**
```json
{
  "success": true,
  "data": {
    "transactions": [
      {
        "id": "uuid",
        "type": "sent",
        "fromAddress": "GXXX...XXX",
        "toAddress": "GYYY...YYY",
        "amount": "100.50",
        "txHash": "abc123...",
        "status": "completed",
        "createdAt": "2024-01-01T00:00:00.000Z"
      }
    ]
  }
}
```

---

### Vault

#### Get Vault Status

Get the user's savings vault status.

```
GET /vault/status
Authorization: Bearer <token>
```

**Success Response (200):**
```json
{
  "success": true,
  "data": {
    "totalLocked": "1000.000000",
    "deposits": [
      {
        "id": "uuid",
        "amount": "500.000000",
        "unlockTime": "2024-06-01T00:00:00.000Z",
        "isUnlocked": false,
        "timeRemaining": 30,
        "createdAt": "2024-01-01T00:00:00.000Z"
      }
    ]
  }
}
```

---

#### Deposit to Vault

Lock tokens in the savings vault.

```
POST /vault/deposit
Authorization: Bearer <token>
```

**Request Body:**
```json
{
  "amount": 500.00,    // Amount to deposit
  "lockDays": 30       // Lock period (1-365 days)
}
```

**Success Response (201):**
```json
{
  "success": true,
  "message": "Deposit successful",
  "data": {
    "depositId": "uuid",
    "amount": "500.000000",
    "unlockTime": "2024-06-01T00:00:00.000Z",
    "lockDays": 30,
    "status": "locked"
  }
}
```

---

#### Withdraw from Vault

Withdraw unlocked tokens from the vault.

```
POST /vault/withdraw
Authorization: Bearer <token>
```

**Request Body:**
```json
{
  "depositId": "uuid"  // ID of the deposit to withdraw
}
```

**Success Response (200):**
```json
{
  "success": true,
  "message": "Withdrawal successful",
  "data": {
    "depositId": "uuid",
    "amount": "500.000000",
    "status": "withdrawn"
  }
}
```

**Error Response (400):**
```json
{
  "success": false,
  "message": "Deposit still locked. 15 days remaining."
}
```

---

### Faucet

#### Get Faucet Status

Get the user's faucet claim status.

```
GET /faucet/status
Authorization: Bearer <token>
```

**Success Response (200):**
```json
{
  "success": true,
  "data": {
    "canClaim": true,
    "nextClaimAt": null,
    "lastClaimAt": "2024-01-01T00:00:00.000Z",
    "claimAmount": "100",
    "totalClaimed": "500.000000",
    "claimCount": 5
  }
}
```

---

#### Claim from Faucet

Claim tokens from the faucet (once per 24 hours).

```
POST /faucet/claim
Authorization: Bearer <token>
```

**Success Response (201):**
```json
{
  "success": true,
  "message": "Claim successful",
  "data": {
    "claimId": "uuid",
    "amount": "100",
    "claimedAt": "2024-01-01T00:00:00.000Z",
    "nextClaimAt": "2024-01-02T00:00:00.000Z"
  }
}
```

**Error Response (429):**
```json
{
  "success": false,
  "message": "Please wait 12 hours before claiming again"
}
```

---

## Error Codes

| Status Code | Description |
|-------------|-------------|
| 200 | Success |
| 201 | Created |
| 400 | Bad Request - Invalid input |
| 401 | Unauthorized - Invalid or missing token |
| 403 | Forbidden - Not allowed |
| 404 | Not Found |
| 429 | Too Many Requests - Rate limited |
| 500 | Internal Server Error |

## Rate Limiting

All endpoints are rate limited to 100 requests per 15-minute window per IP address.

**Rate Limit Headers:**
```
X-RateLimit-Limit: 100
X-RateLimit-Remaining: 99
X-RateLimit-Reset: 1704067200
```

---

## Example Usage (cURL)

### Register
```bash
curl -X POST http://localhost:3001/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email": "test@example.com", "password": "password123"}'
```

### Login
```bash
curl -X POST http://localhost:3001/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email": "test@example.com", "password": "password123"}'
```

### Get Balance
```bash
curl http://localhost:3001/wallet/balance \
  -H "Authorization: Bearer <token>"
```

### Send Tokens
```bash
curl -X POST http://localhost:3001/wallet/send \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{"toAddress": "GXXX...XXX", "amount": 50}'
```

### Deposit to Vault
```bash
curl -X POST http://localhost:3001/vault/deposit \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{"amount": 100, "lockDays": 30}'
```

### Claim from Faucet
```bash
curl -X POST http://localhost:3001/faucet/claim \
  -H "Authorization: Bearer <token>"
```
