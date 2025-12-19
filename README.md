# Lottery Gaming Platform

A complete, production-ready web application for a legal, skill-based & state-compliant lottery gaming platform.

## 📋 Project Status

### ✅ Completed
- [x] Database schema design (MongoDB)
- [x] Backend project structure
- [x] Core configuration files
- [x] Database models (User, Wallet, Transaction, Game, Ticket, DrawResult, StateRule, Notification, AuditLog)
- [x] Middleware (Authentication, Error Handling, Rate Limiting)
- [x] API structure design
- [x] Architecture documentation

### 🚧 In Progress
- [ ] Authentication & Authorization services
- [ ] Wallet & Payment services
- [ ] Game modules implementation
- [ ] Admin panel APIs
- [ ] Frontend React application

### 📝 Pending
- [ ] Frontend components
- [ ] Legal compliance features
- [ ] Deployment configuration

## 🏗️ Architecture

### Backend Structure
```
backend/
├── src/
│   ├── config/          # Database, Redis, Environment config
│   ├── models/          # MongoDB models (9 models)
│   ├── services/        # Business logic layer
│   ├── controllers/     # Request handlers
│   ├── routes/          # API routes
│   ├── middleware/      # Express middleware
│   ├── utils/           # Utilities (logger, errors, constants)
│   ├── jobs/            # Scheduled cron jobs
│   ├── queues/          # Background job queues
│   └── server.js        # Express app entry point
```

### Database Collections
1. **Users** - User accounts, profiles, KYC, spending limits
2. **Wallets** - Internal wallet balances and limits
3. **Transactions** - All financial transactions
4. **Games** - Game configurations (Daily, Weekly, Bumper, Online, Scratch Card)
5. **Tickets** - Purchased lottery tickets
6. **DrawResults** - Completed draws with winners
7. **StateRules** - Legal compliance rules per state
8. **Notifications** - User notifications
9. **AuditLogs** - System audit trail

## 🚀 Getting Started

### Prerequisites
- Node.js 18+ 
- MongoDB 6+
- Redis 7+ (optional, for caching)
- npm or yarn

### Installation

1. **Clone the repository**
```bash
git clone <repository-url>
cd lottory
```

2. **Install backend dependencies**
```bash
cd backend
npm install
```

3. **Set up environment variables**
```bash
cp .env.example .env
# Edit .env with your configuration
```

4. **Start MongoDB**
```bash
# Make sure MongoDB is running on localhost:27017
mongod
```

5. **Start Redis (optional)**
```bash
redis-server
```

6. **Run the backend server**
```bash
npm run dev
```

The server will start on `http://localhost:5000`

### Environment Variables

Key environment variables to configure:
- `MONGODB_URI` - MongoDB connection string
- `JWT_SECRET` - Secret key for JWT tokens
- `REDIS_HOST` - Redis host (default: localhost)
- `FRONTEND_URL` - Frontend URL for CORS

See `backend/.env.example` for all available options.

## 📚 Documentation

- [Database Schema](./docs/DATABASE_SCHEMA.md) - Complete MongoDB schema design
- [API Structure](./docs/API_STRUCTURE.md) - RESTful API endpoints documentation
- [Architecture](./docs/ARCHITECTURE.md) - System architecture and design patterns

## 🔐 Security Features

- JWT-based authentication
- Rate limiting on all endpoints
- Password hashing with bcrypt
- Input validation
- CORS configuration
- Helmet security headers
- Audit logging

## 🎮 Game Types Supported

1. **Daily Lottery** - Daily draws with fixed draw times
2. **Weekly Lottery** - Weekly draws with subscription option
3. **Bumper Lottery** - Seasonal/festival-based high jackpot draws
4. **Online Lottery** - Fully online with provably fair RNG
5. **Scratch Card** - Instant win games with daily limits

## ⚖️ Legal & Compliance

- State-based geo-restriction
- Age verification (18+)
- KYC verification system
- Responsible gaming limits
- Spending caps (daily/weekly/monthly)
- Game availability by state
- Legal disclaimer pages

## 🛠️ Tech Stack

### Backend
- **Runtime**: Node.js 18+
- **Framework**: Express.js
- **Database**: MongoDB 6+
- **Cache**: Redis 7+
- **Queue**: Bull/BullMQ
- **Auth**: JWT
- **Validation**: Joi

### Frontend (Planned)
- **Framework**: React 18+
- **Styling**: Tailwind CSS
- **State**: Redux Toolkit / Zustand
- **Routing**: React Router

## 📝 API Endpoints

### Authentication
- `POST /api/v1/auth/register` - Register new user
- `POST /api/v1/auth/send-otp` - Send OTP
- `POST /api/v1/auth/verify-otp` - Verify OTP and login
- `GET /api/v1/auth/me` - Get current user

### Wallet
- `GET /api/v1/wallet/balance` - Get wallet balance
- `POST /api/v1/wallet/deposit` - Initiate deposit
- `POST /api/v1/wallet/withdraw` - Request withdrawal
- `GET /api/v1/wallet/transactions` - Transaction history

### Games
- `GET /api/v1/games` - List all games
- `GET /api/v1/games/:gameId` - Get game details
- `POST /api/v1/tickets/purchase` - Purchase tickets

### Admin
- `GET /api/v1/admin/dashboard` - Dashboard stats
- `POST /api/v1/admin/games` - Create game
- `POST /api/v1/admin/games/:gameId/draw` - Trigger draw

See [API Structure](./docs/API_STRUCTURE.md) for complete documentation.

## 🧪 Testing

```bash
# Run tests
npm test

# Run tests with coverage
npm run test:coverage

# Watch mode
npm run test:watch
```

## 📦 Deployment

### Production Checklist
- [ ] Set `NODE_ENV=production`
- [ ] Configure secure JWT secrets
- [ ] Set up MongoDB replica set
- [ ] Configure Redis cluster
- [ ] Set up SSL/TLS certificates
- [ ] Configure payment gateway webhooks
- [ ] Set up monitoring and logging
- [ ] Configure backup strategy

### Docker (Optional)
```bash
docker-compose up -d
```

## 🤝 Contributing

1. Follow the existing code structure
2. Write tests for new features
3. Update documentation
4. Follow ESLint rules

## 📄 License

[Add your license here]

## 🆘 Support

For issues and questions, please open an issue in the repository.

---

**Note**: This is a production-ready foundation. Complete implementation of services, controllers, and frontend components is in progress.

