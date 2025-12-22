# Quick Start Guide

## Prerequisites Check

Before starting, ensure you have:
- ✅ Node.js 18+ installed
- ✅ npm installed
- ✅ MongoDB (choose one option below)

## Step 1: Install Dependencies

```powershell
cd backend
npm install
```

## Step 2: Set Up MongoDB

**Choose ONE of these options:**

### Option A: MongoDB Atlas (Easiest - Recommended) ⭐

1. Go to https://www.mongodb.com/cloud/atlas/register
2. Create free account and cluster
3. Get connection string
4. Update `.env` file with connection string

### Option B: Local MongoDB

1. Download from https://www.mongodb.com/try/download/community
2. Install and start MongoDB service
3. Use: `MONGODB_URI=mongodb://localhost:27017/lottery_platform`

See `MONGODB_SETUP.md` for detailed instructions.

## Step 3: Create .env File

Create `backend/.env` file with minimum required variables:

```env
# Required
MONGODB_URI=mongodb://localhost:27017/lottery_platform
JWT_SECRET=your_super_secret_jwt_key_change_this
JWT_REFRESH_SECRET=your_refresh_token_secret_change_this

# Optional (has defaults)
PORT=5000
FRONTEND_URL=http://localhost:3000
```

Or copy from `env.template`:
```powershell
copy env.template .env
# Then edit .env and update the values
```

## Step 4: Start Backend Server

```powershell
npm run dev
```

You should see:
```
✅ MongoDB connected successfully
🚀 Server running on port 5000
```

## Step 5: Test the API

Open browser or use curl:
```
http://localhost:5000/health
```

Should return:
```json
{
  "status": "ok",
  "timestamp": "...",
  "database": "connected"
}
```

## Troubleshooting

### MongoDB Connection Error

**Error:** `MongoServerError: connect ECONNREFUSED`

**Solutions:**
1. **If using local MongoDB:**
   - Check if MongoDB service is running: `Get-Service MongoDB`
   - Start service: `Start-Service MongoDB`
   - Or install MongoDB (see MONGODB_SETUP.md)

2. **If using MongoDB Atlas:**
   - Verify connection string in `.env`
   - Check IP whitelist in Atlas dashboard
   - Verify username/password

3. **Use MongoDB Atlas (easiest):**
   - No installation needed
   - Free tier available
   - See MONGODB_SETUP.md

### Port Already in Use

Change PORT in `.env`:
```env
PORT=5001
```

### Missing Environment Variables

Make sure `.env` file exists in `backend/` folder with:
- `MONGODB_URI`
- `JWT_SECRET`
- `JWT_REFRESH_SECRET`

## Next Steps

Once backend is running:
1. Start frontend (see `frontend/README.md`)
2. Test registration and login
3. Explore the API endpoints

## Need Help?

- Check `MONGODB_SETUP.md` for MongoDB setup
- Check `README.md` for full documentation
- Check `docs/` folder for architecture details

