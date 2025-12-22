# Setup Guide

## Prerequisites

- Node.js 18+
- MongoDB 6+
- Redis 7+ (optional, for caching)
- npm or yarn

## Backend Setup

1. Navigate to backend directory:
```bash
cd backend
```

2. Install dependencies:
```bash
npm install
```

3. Create `.env` file from `.env.example`:
```bash
cp .env.example .env
```

4. Configure environment variables in `.env`:
```env
MONGODB_URI=mongodb://localhost:27017/lottery_platform
JWT_SECRET=your_super_secret_jwt_key
JWT_REFRESH_SECRET=your_refresh_token_secret
REDIS_HOST=localhost
REDIS_PORT=6379
FRONTEND_URL=http://localhost:3000
```

5. Start MongoDB:
```bash
mongod
```

6. Start Redis (optional):
```bash
redis-server
```

7. Start backend server:
```bash
npm run dev
```

Backend will run on `http://localhost:5000`

## Frontend Setup

1. Navigate to frontend directory:
```bash
cd frontend
```

2. Install dependencies:
```bash
npm install
```

3. Create `.env` file:
```env
VITE_API_BASE_URL=http://localhost:5000/api/v1
```

4. Start development server:
```bash
npm run dev
```

Frontend will run on `http://localhost:3000`

## Testing the Application

1. Open `http://localhost:3000` in your browser
2. Register a new account
3. Verify OTP
4. Login and explore the platform

## API Endpoints

- Backend API: `http://localhost:5000/api/v1`
- Health Check: `http://localhost:5000/health`

## Troubleshooting

### MongoDB Connection Error
- Ensure MongoDB is running: `mongod`
- Check `MONGODB_URI` in `.env`

### Redis Connection Error
- Redis is optional, app will work without it (with degraded performance)
- To use Redis: `redis-server`

### Port Already in Use
- Change `PORT` in backend `.env`
- Change port in `frontend/vite.config.js`

