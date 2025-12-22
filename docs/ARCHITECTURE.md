# System Architecture
## Lottery Gaming Platform - Technical Architecture

---

## 1. Overall Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                        Frontend (React)                      │
│  - User Portal  -  Admin Panel  -  Public Pages            │
└──────────────────────┬──────────────────────────────────────┘
                       │ HTTPS/REST API + WebSocket
┌──────────────────────┴──────────────────────────────────────┐
│                    API Gateway / Load Balancer               │
└──────────────────────┬──────────────────────────────────────┘
                       │
┌──────────────────────┴──────────────────────────────────────┐
│                  Backend (Node.js + Express)                │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐     │
│  │   Auth API   │  │  Games API   │  │ Payment API  │     │
│  └──────────────┘  └──────────────┘  └──────────────┘     │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐     │
│  │  Admin API   │  │  Draw API   │  │  Wallet API  │     │
│  └──────────────┘  └──────────────┘  └──────────────┘     │
└──────────────────────┬──────────────────────────────────────┘
                       │
        ┌──────────────┼──────────────┐
        │              │              │
┌───────┴────┐  ┌──────┴──────┐  ┌───┴────────┐
│  MongoDB   │  │    Redis    │  │  Queue     │
│  (Primary) │  │   (Cache)   │  │  (Bull)    │
└────────────┘  └─────────────┘  └────────────┘
        │
┌───────┴────┐
│  External  │
│  Services  │
│  - SMS/OTP │
│  - Payment │
│  - KYC     │
└────────────┘
```

---

## 2. Backend Architecture (Service-Based)

### Folder Structure
```
backend/
├── src/
│   ├── config/           # Configuration files
│   │   ├── database.js
│   │   ├── redis.js
│   │   ├── jwt.js
│   │   └── env.js
│   │
│   ├── models/           # MongoDB Models/Schemas
│   │   ├── User.js
│   │   ├── Wallet.js
│   │   ├── Transaction.js
│   │   ├── Game.js
│   │   ├── Ticket.js
│   │   ├── DrawResult.js
│   │   ├── StateRule.js
│   │   ├── Notification.js
│   │   └── AuditLog.js
│   │
│   ├── services/         # Business Logic Layer
│   │   ├── auth/
│   │   │   ├── AuthService.js
│   │   │   ├── OTPService.js
│   │   │   └── TokenService.js
│   │   ├── wallet/
│   │   │   ├── WalletService.js
│   │   │   └── PaymentService.js
│   │   ├── games/
│   │   │   ├── GameService.js
│   │   │   ├── DailyLotteryService.js
│   │   │   ├── WeeklyLotteryService.js
│   │   │   ├── BumperLotteryService.js
│   │   │   ├── OnlineLotteryService.js
│   │   │   └── ScratchCardService.js
│   │   ├── draws/
│   │   │   ├── DrawService.js
│   │   │   └── RNGService.js
│   │   ├── tickets/
│   │   │   └── TicketService.js
│   │   ├── compliance/
│   │   │   ├── GeoRestrictionService.js
│   │   │   ├── AgeVerificationService.js
│   │   │   └── SpendingLimitService.js
│   │   ├── kyc/
│   │   │   └── KYCService.js
│   │   └── notifications/
│   │       └── NotificationService.js
│   │
│   ├── controllers/      # Request Handlers
│   │   ├── authController.js
│   │   ├── walletController.js
│   │   ├── gameController.js
│   │   ├── ticketController.js
│   │   ├── drawController.js
│   │   ├── adminController.js
│   │   └── publicController.js
│   │
│   ├── routes/           # API Routes
│   │   ├── auth.routes.js
│   │   ├── wallet.routes.js
│   │   ├── games.routes.js
│   │   ├── tickets.routes.js
│   │   ├── draws.routes.js
│   │   ├── admin.routes.js
│   │   └── public.routes.js
│   │
│   ├── middleware/       # Express Middleware
│   │   ├── auth.middleware.js
│   │   ├── validation.middleware.js
│   │   ├── rateLimiter.middleware.js
│   │   ├── geoRestriction.middleware.js
│   │   ├── errorHandler.middleware.js
│   │   └── auditLog.middleware.js
│   │
│   ├── utils/            # Utility Functions
│   │   ├── logger.js
│   │   ├── errors.js
│   │   ├── validators.js
│   │   ├── helpers.js
│   │   └── constants.js
│   │
│   ├── jobs/             # Scheduled Jobs (Cron)
│   │   ├── drawScheduler.js
│   │   ├── spendingLimitReset.js
│   │   └── notificationSender.js
│   │
│   ├── queues/           # Background Jobs (Bull)
│   │   ├── drawQueue.js
│   │   ├── paymentQueue.js
│   │   └── notificationQueue.js
│   │
│   ├── websocket/        # WebSocket Server
│   │   └── socketServer.js
│   │
│   └── server.js         # Express App Entry Point
│
├── tests/                # Test Files
│   ├── unit/
│   ├── integration/
│   └── e2e/
│
├── .env.example
├── package.json
└── README.md
```

---

## 3. Frontend Architecture

### Folder Structure
```
frontend/
├── public/
│   ├── index.html
│   └── manifest.json
│
├── src/
│   ├── components/       # Reusable Components
│   │   ├── common/
│   │   │   ├── Button.jsx
│   │   │   ├── Input.jsx
│   │   │   ├── Modal.jsx
│   │   │   └── Loading.jsx
│   │   ├── layout/
│   │   │   ├── Header.jsx
│   │   │   ├── Footer.jsx
│   │   │   └── Sidebar.jsx
│   │   └── games/
│   │       ├── TicketSelector.jsx
│   │       ├── NumberPicker.jsx
│   │       └── ScratchCard.jsx
│   │
│   ├── pages/            # Page Components
│   │   ├── auth/
│   │   │   ├── Login.jsx
│   │   │   ├── Register.jsx
│   │   │   └── OTPVerification.jsx
│   │   ├── dashboard/
│   │   │   └── Dashboard.jsx
│   │   ├── games/
│   │   │   ├── GameList.jsx
│   │   │   ├── GameDetail.jsx
│   │   │   └── PurchaseTicket.jsx
│   │   ├── wallet/
│   │   │   ├── Wallet.jsx
│   │   │   ├── Deposit.jsx
│   │   │   └── Withdraw.jsx
│   │   ├── tickets/
│   │   │   ├── MyTickets.jsx
│   │   │   └── TicketDetail.jsx
│   │   ├── draws/
│   │   │   ├── DrawResults.jsx
│   │   │   └── Winners.jsx
│   │   ├── admin/
│   │   │   ├── AdminDashboard.jsx
│   │   │   ├── GameManagement.jsx
│   │   │   ├── UserManagement.jsx
│   │   │   └── DrawManagement.jsx
│   │   └── legal/
│   │       ├── Terms.jsx
│   │       ├── Privacy.jsx
│   │       └── Disclaimer.jsx
│   │
│   ├── services/         # API Services
│   │   ├── api.js
│   │   ├── authService.js
│   │   ├── walletService.js
│   │   ├── gameService.js
│   │   └── ticketService.js
│   │
│   ├── store/            # State Management (Redux/Zustand)
│   │   ├── slices/
│   │   │   ├── authSlice.js
│   │   │   ├── walletSlice.js
│   │   │   └── gameSlice.js
│   │   └── store.js
│   │
│   ├── hooks/            # Custom React Hooks
│   │   ├── useAuth.js
│   │   ├── useWallet.js
│   │   ├── useWebSocket.js
│   │   └── useGeoLocation.js
│   │
│   ├── utils/            # Utility Functions
│   │   ├── constants.js
│   │   ├── formatters.js
│   │   ├── validators.js
│   │   └── helpers.js
│   │
│   ├── context/          # React Context
│   │   ├── AuthContext.jsx
│   │   └── WebSocketContext.jsx
│   │
│   ├── App.jsx           # Main App Component
│   ├── index.jsx         # Entry Point
│   └── routes.jsx       # Route Configuration
│
├── tailwind.config.js
├── package.json
└── README.md
```

---

## 4. Key Design Patterns

### Service Layer Pattern
- Controllers handle HTTP requests/responses
- Services contain business logic
- Models handle data access
- Separation of concerns for maintainability

### Repository Pattern (Optional)
- Abstract data access layer
- Easier to swap databases
- Better testability

### Factory Pattern
- Game service factory for different game types
- Payment gateway factory for different providers

### Observer Pattern
- Event-driven architecture for draws
- WebSocket notifications
- Queue-based job processing

---

## 5. Security Architecture

### Authentication Flow
```
1. User requests OTP → OTPService generates → SMS/Email sent
2. User submits OTP → Verify → Generate JWT → Return token
3. Subsequent requests → Validate JWT → Process request
```

### Authorization
- Role-based access control (RBAC)
- Route-level middleware checks
- Resource-level permission checks

### Data Protection
- Password hashing (bcrypt)
- Sensitive data encryption (PAN, Aadhaar)
- JWT token expiration
- Rate limiting
- CORS configuration

---

## 6. Payment Flow

```
1. User initiates deposit → Create transaction (pending)
2. Generate payment gateway order → Redirect to gateway
3. User completes payment → Gateway webhook received
4. Verify webhook signature → Update transaction status
5. Credit wallet → Notify user
```

### Idempotency
- Gateway transaction IDs stored
- Duplicate webhook detection
- Transaction state machine

---

## 7. Draw Execution Flow

```
1. Cron job triggers → Check scheduled draws
2. Close ticket sales → Validate game state
3. Execute RNG → Generate winning numbers
4. Calculate winners → Update tickets
5. Distribute prizes → Credit wallets
6. Send notifications → Update draw status
7. Log audit trail → Complete
```

### RNG Service
- Cryptographically secure random number generation
- Provably fair algorithm
- Seed generation and verification
- Audit logging

---

## 8. Compliance & Geo-Restriction

### Middleware Chain
```
Request → Auth → Geo Check → State Rules → Age Verify → Spending Limits → Route Handler
```

### State Rules Engine
- Database-driven configuration
- Runtime evaluation
- Cached for performance

---

## 9. Scalability Considerations

### Horizontal Scaling
- Stateless API design
- Load balancer ready
- Session stored in Redis (if needed)

### Database Scaling
- MongoDB replica sets
- Read replicas for analytics
- Indexing strategy
- Aggregation pipelines

### Caching Strategy
- Redis for frequently accessed data
- State rules cached
- Game configurations cached
- User sessions cached

### Queue System
- Bull/BullMQ for background jobs
- Draw execution queued
- Notification sending queued
- Payment processing queued

---

## 10. Monitoring & Logging

### Logging
- Structured logging (Winston/Pino)
- Log levels (error, warn, info, debug)
- Request/response logging
- Error tracking (Sentry)

### Monitoring
- Health check endpoints
- Performance metrics
- Error rates
- Transaction success rates

### Alerting
- Critical error alerts
- Payment failure alerts
- Draw execution failures
- System downtime alerts

---

## 11. Testing Strategy

### Unit Tests
- Service layer logic
- Utility functions
- Validators

### Integration Tests
- API endpoints
- Database operations
- External service mocks

### E2E Tests
- Critical user flows
- Payment flows
- Draw execution flows

---

## 12. Deployment Architecture

### Development
- Local MongoDB
- Local Redis
- Environment variables

### Staging
- Docker containers
- Separate databases
- Test payment gateways

### Production
- Container orchestration (Kubernetes/Docker Swarm)
- Database clusters
- Redis clusters
- CDN for static assets
- SSL/TLS certificates

---

## 13. Technology Stack Summary

### Backend
- **Runtime**: Node.js 18+
- **Framework**: Express.js
- **Database**: MongoDB 6+
- **Cache**: Redis 7+
- **Queue**: Bull/BullMQ
- **Auth**: JWT (jsonwebtoken)
- **Validation**: Joi/Zod
- **Logging**: Winston/Pino

### Frontend
- **Framework**: React 18+
- **Styling**: Tailwind CSS
- **State**: Redux Toolkit / Zustand
- **Routing**: React Router
- **HTTP**: Axios
- **WebSocket**: Socket.io-client
- **Forms**: React Hook Form

### DevOps
- **Containerization**: Docker
- **CI/CD**: GitHub Actions / GitLab CI
- **Monitoring**: Prometheus / Grafana
- **Error Tracking**: Sentry

---

## 14. API Versioning

- URL-based versioning: `/api/v1/`, `/api/v2/`
- Backward compatibility maintained
- Deprecation notices in headers

---

## 15. Error Handling

### Centralized Error Handler
- Consistent error response format
- Error logging
- User-friendly error messages
- Stack traces in development only

### Error Types
- Validation errors (400)
- Authentication errors (401)
- Authorization errors (403)
- Not found errors (404)
- Business logic errors (422)
- Server errors (500)

