# Deployment Guide

## Production Deployment Checklist

### 1. Environment Variables

#### Backend (.env)
```env
NODE_ENV=production
PORT=5000
MONGODB_URI=mongodb+srv://user:pass@cluster.mongodb.net/lottery_platform
JWT_SECRET=your_super_secret_jwt_key_min_32_chars
JWT_REFRESH_SECRET=your_refresh_secret_min_32_chars
REDIS_HOST=your_redis_host
REDIS_PORT=6379
FRONTEND_URL=https://yourdomain.com
RAZORPAY_KEY_ID=your_razorpay_key
RAZORPAY_KEY_SECRET=your_razorpay_secret
```

#### Frontend (.env)
```env
VITE_API_BASE_URL=https://api.yourdomain.com/api/v1
```

### 2. Database Setup

#### MongoDB Atlas (Recommended)
1. Create cluster on MongoDB Atlas
2. Create database user
3. Whitelist server IP
4. Get connection string
5. Update `MONGODB_URI` in `.env`

#### Local MongoDB
- Ensure MongoDB is running
- Create database: `lottery_platform`
- Update `MONGODB_URI` in `.env`

### 3. Redis Setup

#### Redis Cloud (Recommended)
1. Create account on Redis Cloud
2. Create database
3. Get connection details
4. Update `REDIS_HOST` and `REDIS_PASSWORD` in `.env`

#### Local Redis
- Install and start Redis
- Update `REDIS_HOST` in `.env`

### 4. Payment Gateway Setup

1. **Razorpay:**
   - Create account at https://razorpay.com
   - Get API keys from dashboard
   - Update `RAZORPAY_KEY_ID` and `RAZORPAY_KEY_SECRET`

2. **Stripe (Optional):**
   - Create account at https://stripe.com
   - Get API keys
   - Update `STRIPE_SECRET_KEY` and `STRIPE_WEBHOOK_SECRET`

### 5. Deployment Options

#### Option A: Docker Compose (Recommended)

```bash
# Build and start all services
docker-compose up -d

# View logs
docker-compose logs -f

# Stop services
docker-compose down
```

#### Option B: Manual Deployment

**Backend:**
```bash
cd backend
npm install --production
npm start
```

**Frontend:**
```bash
cd frontend
npm install
npm run build
# Serve dist/ folder with nginx/apache
```

#### Option C: Cloud Platforms

**Heroku:**
```bash
# Backend
heroku create lottery-backend
heroku addons:create mongolab
heroku config:set JWT_SECRET=your_secret
git push heroku main

# Frontend
heroku create lottery-frontend
# Deploy frontend build
```

**AWS/DigitalOcean:**
- Use EC2/Droplet
- Install Node.js, MongoDB, Redis
- Use PM2 for process management
- Use Nginx as reverse proxy

### 6. Process Management

#### PM2 (Recommended)
```bash
# Install PM2
npm install -g pm2

# Start backend
cd backend
pm2 start src/server.js --name lottery-backend

# Start frontend (if not using nginx)
cd frontend
pm2 serve dist 3000 --name lottery-frontend

# Save PM2 configuration
pm2 save
pm2 startup
```

### 7. Reverse Proxy (Nginx)

```nginx
server {
    listen 80;
    server_name yourdomain.com;

    # Frontend
    location / {
        proxy_pass http://localhost:3000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }

    # Backend API
    location /api {
        proxy_pass http://localhost:5000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }
}
```

### 8. SSL/HTTPS

Use Let's Encrypt:
```bash
sudo certbot --nginx -d yourdomain.com
```

### 9. Security Checklist

- [ ] Change all default secrets
- [ ] Enable HTTPS
- [ ] Set up firewall rules
- [ ] Configure CORS properly
- [ ] Set up rate limiting
- [ ] Enable MongoDB authentication
- [ ] Set up backup strategy
- [ ] Configure monitoring
- [ ] Set up error tracking (Sentry)
- [ ] Enable audit logging

### 10. Monitoring

#### Health Checks
- Backend: `GET /health`
- Monitor MongoDB connection
- Monitor Redis connection
- Monitor API response times

#### Logging
- Backend logs: `backend/logs/`
- Set up log rotation
- Use centralized logging (ELK, CloudWatch)

### 11. Backup Strategy

#### MongoDB Backup
```bash
# Daily backup
mongodump --uri="mongodb://..." --out=/backups/$(date +%Y%m%d)
```

#### Database Backup Script
Create cron job for automated backups

### 12. Scaling

#### Horizontal Scaling
- Use load balancer
- Multiple backend instances
- MongoDB replica set
- Redis cluster

#### Vertical Scaling
- Increase server resources
- Optimize database queries
- Add caching layers

### 13. CI/CD Pipeline

#### GitHub Actions Example
```yaml
name: Deploy
on:
  push:
    branches: [main]
jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2
      - name: Deploy to server
        run: |
          # Deployment commands
```

## Production Environment Variables Template

See `backend/env.template` for all available environment variables.

## Support

For issues, check:
- Application logs
- MongoDB logs
- Redis logs
- Server logs
- Error tracking (Sentry)

