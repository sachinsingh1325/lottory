# API Structure Design
## RESTful API Endpoints for Lottery Gaming Platform

---

## Base URL Structure
- **Development**: `http://localhost:5000/api/v1`
- **Production**: `https://api.yourdomain.com/api/v1`

---

## Authentication
All protected routes require `Authorization: Bearer <JWT_TOKEN>` header.

---

## 1. Authentication & User Management

### POST `/auth/register`
Register new user
```json
Request: {
  "email": "user@example.com",
  "mobile": "+919876543210",
  "firstName": "John",
  "lastName": "Doe",
  "dateOfBirth": "1990-01-01",
  "state": "MH"
}
Response: {
  "success": true,
  "message": "OTP sent to mobile",
  "otpSent": true
}
```

### POST `/auth/send-otp`
Send OTP to mobile/email
```json
Request: {
  "mobile": "+919876543210" // or "email": "user@example.com"
}
```

### POST `/auth/verify-otp`
Verify OTP and login
```json
Request: {
  "mobile": "+919876543210",
  "otp": "123456"
}
Response: {
  "success": true,
  "token": "jwt_token_here",
  "user": { /* user object */ }
}
```

### POST `/auth/login`
Passwordless login (if enabled)
```json
Request: {
  "email": "user@example.com" // or mobile
}
```

### POST `/auth/refresh`
Refresh JWT token
```json
Request: {
  "refreshToken": "refresh_token_here"
}
```

### GET `/auth/me`
Get current user profile
```json
Response: {
  "user": {
    "id": "...",
    "email": "...",
    "profile": { /* ... */ },
    "wallet": { "balance": 10000 },
    "kyc": { "status": "verified" }
  }
}
```

### PUT `/auth/profile`
Update user profile
```json
Request: {
  "firstName": "John",
  "lastName": "Doe",
  "address": { /* ... */ }
}
```

---

## 2. KYC Verification

### POST `/kyc/submit`
Submit KYC documents
```json
Request: {
  "pan": "ABCDE1234F",
  "aadhaar": "1234 5678 9012",
  "documents": [
    { "type": "pan", "url": "https://..." },
    { "type": "aadhaar", "url": "https://..." }
  ]
}
```

### GET `/kyc/status`
Get KYC verification status
```json
Response: {
  "status": "verified",
  "documents": [ /* ... */ ],
  "verifiedAt": "2024-01-15T10:00:00Z"
}
```

---

## 3. Wallet & Transactions

### GET `/wallet/balance`
Get wallet balance
```json
Response: {
  "balance": 10000, // in paise
  "currency": "INR",
  "limits": {
    "minDeposit": 10000,
    "maxDeposit": 10000000
  }
}
```

### POST `/wallet/deposit`
Initiate deposit
```json
Request: {
  "amount": 10000, // in paise
  "paymentMethod": "upi", // "upi", "card", "netbanking"
  "gateway": "razorpay"
}
Response: {
  "transactionId": "...",
  "gatewayOrderId": "...",
  "paymentUrl": "https://..."
}
```

### POST `/wallet/withdraw`
Request withdrawal
```json
Request: {
  "amount": 50000, // in paise
  "accountDetails": {
    "accountNumber": "...",
    "ifsc": "...",
    "accountHolderName": "..."
  }
}
Response: {
  "transactionId": "...",
  "status": "pending",
  "message": "Withdrawal request submitted for admin approval"
}
```

### GET `/wallet/transactions`
Get transaction history
```json
Query Params: ?type=deposit&status=success&page=1&limit=20
Response: {
  "transactions": [ /* ... */ ],
  "pagination": {
    "page": 1,
    "limit": 20,
    "total": 100,
    "pages": 5
  }
}
```

### POST `/wallet/payment-callback`
Payment gateway webhook (internal)
```json
Request: {
  "gatewayTransactionId": "...",
  "status": "success",
  "amount": 10000,
  "signature": "..."
}
```

---

## 4. Games

### GET `/games`
Get all available games
```json
Query Params: ?type=daily&state=MH
Response: {
  "games": [
    {
      "id": "...",
      "name": "Daily Lottery",
      "type": "daily",
      "ticketPrice": 10000,
      "nextDraw": "2024-01-16T18:00:00Z",
      "prizePool": 5000000,
      "allowedStates": ["MH", "DL", "KA"]
    }
  ]
}
```

### GET `/games/:gameId`
Get game details
```json
Response: {
  "game": { /* full game object */ },
  "nextDraw": { /* draw details */ },
  "recentWinners": [ /* ... */ ]
}
```

### GET `/games/:gameId/draws`
Get draw history
```json
Query Params: ?page=1&limit=10
Response: {
  "draws": [ /* draw results */ ],
  "pagination": { /* ... */ }
}
```

---

## 5. Tickets

### POST `/tickets/purchase`
Purchase ticket(s)
```json
Request: {
  "gameId": "...",
  "quantity": 1,
  "numbers": [1, 2, 3, 4, 5, 6], // Optional, auto-generated if not provided
  "autoGenerate": true
}
Response: {
  "tickets": [
    {
      "ticketNumber": "DL-20240116-001234",
      "numbers": [1, 2, 3, 4, 5, 6],
      "price": 10000,
      "drawDate": "2024-01-16T18:00:00Z"
    }
  ],
  "transactionId": "...",
  "totalAmount": 10000
}
```

### GET `/tickets`
Get user tickets
```json
Query Params: ?gameId=...&status=active&page=1
Response: {
  "tickets": [ /* ... */ ],
  "pagination": { /* ... */ }
}
```

### GET `/tickets/:ticketId`
Get ticket details
```json
Response: {
  "ticket": {
    "ticketNumber": "...",
    "numbers": [1, 2, 3, 4, 5, 6],
    "status": "active",
    "drawDate": "...",
    "prizeWon": null
  }
}
```

### POST `/tickets/scratch`
Scratch card instant win
```json
Request: {
  "gameId": "..."
}
Response: {
  "ticketId": "...",
  "prizeWon": 50000,
  "message": "Congratulations! You won ₹500"
}
```

---

## 6. Draws & Results

### GET `/draws/:drawId`
Get draw result
```json
Response: {
  "draw": {
    "drawNumber": "...",
    "winningNumbers": [1, 2, 3, 4, 5, 6],
    "drawDate": "...",
    "totalPrizePool": 5000000,
    "winners": [ /* ... */ ]
  },
  "userTickets": [ /* user's tickets in this draw */ ]
}
```

### GET `/draws/:drawId/winners`
Get winners list
```json
Query Params: ?rank=1&page=1
Response: {
  "winners": [ /* ... */ ],
  "pagination": { /* ... */ }
}
```

### GET `/draws/live`
Get live/upcoming draws
```json
Response: {
  "upcoming": [ /* ... */ ],
  "live": [ /* ... */ ]
}
```

---

## 7. Prizes

### GET `/prizes/my-prizes`
Get user's prize history
```json
Response: {
  "prizes": [
    {
      "ticketId": "...",
      "drawId": "...",
      "amount": 1000000,
      "rank": 1,
      "status": "claimed",
      "claimedAt": "..."
    }
  ]
}
```

### POST `/prizes/:prizeId/claim`
Claim prize
```json
Response: {
  "success": true,
  "transactionId": "...",
  "amountCredited": 1000000
}
```

---

## 8. Admin APIs

### Authentication
- `POST /admin/auth/login` - Admin login
- `POST /admin/auth/logout` - Admin logout

### Dashboard
- `GET /admin/dashboard` - Dashboard stats
```json
Response: {
  "stats": {
    "totalUsers": 10000,
    "activeUsers": 5000,
    "totalRevenue": 500000000,
    "activeGames": 5,
    "pendingWithdrawals": 50,
    "stateWiseActivity": { /* ... */ }
  }
}
```

### User Management
- `GET /admin/users` - List users (with filters)
- `GET /admin/users/:userId` - Get user details
- `PUT /admin/users/:userId/block` - Block/unblock user
- `PUT /admin/users/:userId/verify-kyc` - Verify KYC
- `GET /admin/users/:userId/transactions` - User transactions
- `GET /admin/users/:userId/tickets` - User tickets

### Game Management
- `POST /admin/games` - Create game
- `PUT /admin/games/:gameId` - Update game
- `DELETE /admin/games/:gameId` - Delete game
- `POST /admin/games/:gameId/draw` - Trigger manual draw
- `PUT /admin/games/:gameId/status` - Change game status
- `PUT /admin/games/:gameId/prize-pool` - Update prize pool

### Transaction Management
- `GET /admin/transactions` - List transactions
- `PUT /admin/transactions/:transactionId/approve` - Approve withdrawal
- `PUT /admin/transactions/:transactionId/reject` - Reject withdrawal

### Draw Management
- `GET /admin/draws` - List all draws
- `POST /admin/draws/:drawId/execute` - Execute draw manually
- `GET /admin/draws/:drawId/analytics` - Draw analytics

### State Rules
- `GET /admin/state-rules` - List state rules
- `POST /admin/state-rules` - Create state rule
- `PUT /admin/state-rules/:stateCode` - Update state rule

### Settings
- `GET /admin/settings` - Get all settings
- `PUT /admin/settings/:key` - Update setting

### CMS
- `GET /admin/cms/pages` - List CMS pages
- `POST /admin/cms/pages` - Create/update page
- `GET /admin/cms/pages/:slug` - Get page content

---

## 9. Public APIs (No Auth Required)

### GET `/public/games`
Get public game list

### GET `/public/draws/:drawId`
Get public draw results

### GET `/public/winners`
Get recent winners (anonymized)

### GET `/public/legal/:page`
Get legal pages (terms, privacy, disclaimer)

### GET `/public/state-availability`
Check game availability by state
```json
Query Params: ?state=MH
Response: {
  "state": "MH",
  "isAllowed": true,
  "availableGames": ["daily", "weekly", "scratch_card"],
  "restrictions": { /* ... */ }
}
```

---

## 10. WebSocket Events (Real-time)

### Connection: `ws://localhost:5000`

### Events:
- `draw:upcoming` - Upcoming draw countdown
- `draw:live` - Live draw in progress
- `draw:completed` - Draw completed
- `ticket:purchased` - Ticket purchase confirmation
- `prize:won` - Prize won notification
- `wallet:updated` - Wallet balance update

---

## Error Response Format

```json
{
  "success": false,
  "error": {
    "code": "ERROR_CODE",
    "message": "Human readable message",
    "details": { /* additional details */ }
  }
}
```

### Common Error Codes:
- `AUTH_REQUIRED` - Authentication required
- `AUTH_INVALID` - Invalid token
- `VALIDATION_ERROR` - Request validation failed
- `INSUFFICIENT_BALANCE` - Insufficient wallet balance
- `GAME_NOT_AVAILABLE` - Game not available in user's state
- `KYC_REQUIRED` - KYC verification required
- `AGE_RESTRICTION` - User must be 18+
- `SPENDING_LIMIT_EXCEEDED` - Daily/weekly limit exceeded
- `GAME_CLOSED` - Ticket sales closed
- `NOT_FOUND` - Resource not found
- `SERVER_ERROR` - Internal server error

---

## Rate Limiting

- Public APIs: 100 requests/minute
- Authenticated APIs: 1000 requests/minute
- Admin APIs: 5000 requests/minute
- Payment APIs: 10 requests/minute

---

## Pagination

All list endpoints support pagination:
- `?page=1` - Page number (default: 1)
- `?limit=20` - Items per page (default: 20, max: 100)

Response includes pagination metadata:
```json
{
  "data": [ /* ... */ ],
  "pagination": {
    "page": 1,
    "limit": 20,
    "total": 100,
    "pages": 5,
    "hasNext": true,
    "hasPrev": false
  }
}
```

