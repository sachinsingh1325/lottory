# Database Schema Design
## MongoDB Collections for Lottery Gaming Platform

---

## 1. Users Collection

```javascript
{
  _id: ObjectId,
  email: String (unique, required, indexed),
  mobile: String (unique, required, indexed),
  passwordHash: String (optional, for passwordless),
  otp: {
    code: String,
    expiresAt: Date,
    attempts: Number
  },
  profile: {
    firstName: String,
    lastName: String,
    dateOfBirth: Date, // For age verification (18+)
    state: String, // State code (e.g., "MH", "DL", "KA")
    address: {
      street: String,
      city: String,
      pincode: String,
      state: String
    }
  },
  kyc: {
    status: String, // "pending", "verified", "rejected", "not_submitted"
    pan: String (encrypted),
    aadhaar: String (encrypted),
    documents: [{
      type: String, // "pan", "aadhaar", "address_proof"
      url: String,
      uploadedAt: Date,
      verifiedAt: Date
    }],
    verifiedAt: Date,
    verifiedBy: ObjectId // Admin user ID
  },
  walletId: ObjectId (ref: "wallets"),
  role: String, // "user", "admin", "super_admin"
  isActive: Boolean (default: true),
  isBlocked: Boolean (default: false),
  blockedReason: String,
  responsibleGaming: {
    dailyLimit: Number, // Max spending per day
    weeklyLimit: Number, // Max spending per week
    monthlyLimit: Number, // Max spending per month
    currentDailySpent: Number,
    currentWeeklySpent: Number,
    currentMonthlySpent: Number,
    lastResetDate: Date
  },
  preferences: {
    notifications: {
      email: Boolean,
      sms: Boolean,
      push: Boolean
    },
    language: String (default: "en")
  },
  lastLoginAt: Date,
  createdAt: Date,
  updatedAt: Date
}
```

**Indexes:**
- `email`: unique
- `mobile`: unique
- `state`: for geo-filtering
- `kyc.status`: for filtering verified users
- `role`: for admin queries

---

## 2. Wallets Collection

```javascript
{
  _id: ObjectId,
  userId: ObjectId (ref: "users", required, indexed),
  balance: Number (default: 0, min: 0), // In paise/smallest currency unit
  currency: String (default: "INR"),
  limits: {
    minDeposit: Number, // Admin configurable
    maxDeposit: Number,
    minWithdrawal: Number,
    maxWithdrawal: Number,
    dailyDepositLimit: Number,
    dailyWithdrawalLimit: Number
  },
  status: String, // "active", "frozen", "suspended"
  frozenReason: String,
  createdAt: Date,
  updatedAt: Date
}
```

**Indexes:**
- `userId`: unique
- `status`: for filtering active wallets

---

## 3. Transactions Collection

```javascript
{
  _id: ObjectId,
  userId: ObjectId (ref: "users", required, indexed),
  walletId: ObjectId (ref: "wallets", required),
  type: String, // "deposit", "withdrawal", "ticket_purchase", "prize_win", "refund"
  amount: Number (required), // In paise
  currency: String (default: "INR"),
  status: String, // "pending", "processing", "success", "failed", "cancelled"
  paymentMethod: String, // "upi", "card", "netbanking", "stripe", "internal"
  paymentGateway: String, // "razorpay", "stripe", "paytm", etc.
  gatewayTransactionId: String,
  gatewayResponse: Object, // Store full gateway response
  description: String,
  metadata: {
    ticketId: ObjectId, // If type is ticket_purchase
    gameId: ObjectId, // If related to a game
    drawId: ObjectId, // If prize win
    adminId: ObjectId // If manually processed
  },
  failureReason: String,
  processedAt: Date,
  createdAt: Date,
  updatedAt: Date
}
```

**Indexes:**
- `userId`: for user transaction history
- `status`: for filtering pending transactions
- `type`: for analytics
- `createdAt`: for date range queries
- `gatewayTransactionId`: unique (when present)

---

## 4. Games Collection

```javascript
{
  _id: ObjectId,
  name: String (required),
  type: String, // "daily", "weekly", "bumper", "online", "scratch_card"
  status: String, // "draft", "active", "paused", "completed", "cancelled"
  config: {
    ticketPrice: Number, // In paise
    maxTicketsPerUser: Number, // Per draw/period
    drawTime: String, // "HH:mm" format (for daily/weekly)
    drawDay: Number, // 0-6 for weekly (0 = Sunday)
    drawDate: Date, // For bumper/one-time draws
    autoCloseBeforeDraw: Number, // Minutes before draw to close sales
    prizeDistribution: [{
      rank: Number, // 1 = first prize, 2 = second, etc.
      percentage: Number, // Percentage of prize pool
      fixedAmount: Number // Optional fixed amount (overrides percentage)
    }],
    // Scratch card specific
    scratchCardConfig: {
      dailyLimit: Number,
      prizeProbabilities: [{
        prizeAmount: Number,
        probability: Number // 0-1
      }]
    },
    // Bumper specific
    festivalTheme: String,
    salesStartDate: Date,
    salesEndDate: Date,
    progressBarEnabled: Boolean
  },
  prizePool: {
    current: Number, // Current prize pool amount
    guaranteed: Number, // Minimum guaranteed prize
    contributionPerTicket: Number // Amount added to pool per ticket
  },
  allowedStates: [String], // State codes where game is available
  blockedStates: [String], // Explicitly blocked states
  isSkillBased: Boolean, // For legal compliance
  rngProvider: String, // "internal", "blockchain", "third_party"
  rngSeed: String, // For provably fair
  createdAt: Date,
  updatedAt: Date,
  createdBy: ObjectId (ref: "users") // Admin user
}
```

**Indexes:**
- `type`: for filtering game types
- `status`: for active games
- `allowedStates`: for geo-filtering
- `config.drawDate`: for scheduled draws

---

## 5. Tickets Collection

```javascript
{
  _id: ObjectId,
  ticketNumber: String (unique, required, indexed), // Format: GAME-TYPE-YYYYMMDD-XXXXXX
  userId: ObjectId (ref: "users", required, indexed),
  gameId: ObjectId (ref: "games", required, indexed),
  gameType: String, // Denormalized for quick access
  numbers: [Number], // Selected numbers (if applicable)
  autoGenerated: Boolean, // If numbers were auto-generated
  price: Number, // In paise
  transactionId: ObjectId (ref: "transactions"),
  status: String, // "active", "won", "lost", "cancelled", "refunded"
  drawId: ObjectId (ref: "drawresults"), // Which draw this ticket participated in
  prizeWon: {
    amount: Number,
    rank: Number,
    claimed: Boolean,
    claimedAt: Date
  },
  purchaseDate: Date (indexed),
  createdAt: Date,
  updatedAt: Date
}
```

**Indexes:**
- `ticketNumber`: unique
- `userId`: for user tickets
- `gameId`: for game tickets
- `status`: for filtering active/won tickets
- `drawId`: for draw results
- `purchaseDate`: for date queries

---

## 6. DrawResults Collection

```javascript
{
  _id: ObjectId,
  drawNumber: String (unique, required), // Format: GAME-TYPE-YYYYMMDD-HHMM
  gameId: ObjectId (ref: "games", required, indexed),
  gameType: String,
  drawDate: Date (required, indexed),
  drawTime: Date, // Actual draw execution time
  status: String, // "scheduled", "in_progress", "completed", "cancelled"
  winningNumbers: [Number], // Primary winning numbers
  bonusNumbers: [Number], // Bonus numbers (if applicable)
  totalTicketsSold: Number,
  totalPrizePool: Number,
  winners: [{
    ticketId: ObjectId (ref: "tickets"),
    userId: ObjectId (ref: "users"),
    rank: Number,
    prizeAmount: Number,
    claimed: Boolean,
    claimedAt: Date
  }],
  prizeDistribution: {
    totalDistributed: Number,
    unclaimedAmount: Number,
    distributionBreakdown: [{
      rank: Number,
      count: Number,
      totalAmount: Number
    }]
  },
  rngProof: {
    seed: String,
    hash: String,
    algorithm: String,
    timestamp: Date
  },
  executedBy: ObjectId (ref: "users"), // Admin who triggered (if manual)
  executionType: String, // "automatic", "manual"
  createdAt: Date,
  updatedAt: Date
}
```

**Indexes:**
- `drawNumber`: unique
- `gameId`: for game history
- `drawDate`: for date range queries
- `status`: for filtering completed draws

---

## 7. StateRules Collection

```javascript
{
  _id: ObjectId,
  stateCode: String (unique, required, indexed), // "MH", "DL", "KA", etc.
  stateName: String,
  isAllowed: Boolean (default: false), // Overall state access
  allowedGameTypes: [String], // ["daily", "weekly", "scratch_card"]
  restrictions: {
    minAge: Number (default: 18),
    maxDailySpend: Number, // In paise
    maxWeeklySpend: Number,
    maxMonthlySpend: Number,
    requireKYC: Boolean (default: true),
    requireAddressVerification: Boolean
  },
  legalCompliance: {
    licenseNumber: String,
    licenseExpiry: Date,
    regulatoryBody: String,
    complianceStatus: String // "compliant", "pending", "expired"
  },
  createdAt: Date,
  updatedAt: Date,
  updatedBy: ObjectId (ref: "users") // Admin
}
```

**Indexes:**
- `stateCode`: unique
- `isAllowed`: for quick filtering
- `legalCompliance.complianceStatus`: for compliance checks

---

## 8. Notifications Collection

```javascript
{
  _id: ObjectId,
  userId: ObjectId (ref: "users", required, indexed),
  type: String, // "draw_announcement", "prize_won", "payment_success", "kyc_approved", etc.
  title: String,
  message: String,
  data: Object, // Additional data (gameId, ticketId, amount, etc.)
  channels: [String], // ["email", "sms", "push", "in_app"]
  status: String, // "pending", "sent", "failed", "read"
  readAt: Date,
  sentAt: Date,
  createdAt: Date
}
```

**Indexes:**
- `userId`: for user notifications
- `status`: for pending notifications
- `createdAt`: for cleanup jobs

---

## 9. AuditLogs Collection

```javascript
{
  _id: ObjectId,
  action: String, // "draw_executed", "user_blocked", "payment_processed", "game_created"
  actorId: ObjectId (ref: "users"), // Who performed the action
  actorType: String, // "user", "admin", "system"
  targetType: String, // "draw", "user", "transaction", "game"
  targetId: ObjectId,
  changes: Object, // Before/after state
  ipAddress: String,
  userAgent: String,
  metadata: Object,
  timestamp: Date (indexed)
}
```

**Indexes:**
- `actorId`: for admin activity tracking
- `action`: for filtering specific actions
- `timestamp`: for date range queries
- `targetType` + `targetId`: for entity history

---

## 10. AdminSettings Collection

```javascript
{
  _id: ObjectId,
  key: String (unique, required),
  value: Object,
  category: String, // "payment", "game", "compliance", "notification"
  description: String,
  updatedAt: Date,
  updatedBy: ObjectId (ref: "users")
}
```

**Example Settings:**
- `min_deposit_amount`: 10000 (₹100 in paise)
- `max_deposit_amount`: 10000000 (₹100,000)
- `min_withdrawal_amount`: 10000
- `max_withdrawal_amount`: 10000000
- `default_daily_spend_limit`: 100000 (₹1,000)
- `kyc_required`: true
- `rng_provider`: "internal"

---

## Relationships Summary

```
Users (1) ──→ (1) Wallets
Users (1) ──→ (N) Transactions
Users (1) ──→ (N) Tickets
Users (1) ──→ (N) Notifications
Users (1) ──→ (N) AuditLogs

Games (1) ──→ (N) Tickets
Games (1) ──→ (N) DrawResults

Tickets (N) ──→ (1) DrawResults
Tickets (N) ──→ (1) Transactions

DrawResults (1) ──→ (N) Tickets (winners)
```

---

## Data Validation Rules

1. **Wallet Balance**: Must never go negative (enforced at application level)
2. **Ticket Price**: Must match game configuration at purchase time
3. **Draw Timing**: Cannot execute draw before scheduled time (except manual override)
4. **State Access**: User state must be in allowedStates for game
5. **KYC**: Must be verified before large transactions or withdrawals
6. **Age**: Must be 18+ based on dateOfBirth
7. **Spending Limits**: Enforced at transaction time

---

## Performance Considerations

1. **Indexes**: All foreign keys and frequently queried fields are indexed
2. **Denormalization**: Game type stored in tickets for faster queries
3. **Aggregation**: Use MongoDB aggregation for complex analytics
4. **Caching**: Frequently accessed data (state rules, game configs) should be cached
5. **Archiving**: Old draw results and tickets can be archived after claim period

