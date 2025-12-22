# Fix MongoDB Connection Issue

## Problem
The error `querySrv ENOTFOUND _mongodb._tcp.cluster0.xxxxx.mongodb.net` indicates that your `.env` file contains placeholder values instead of your actual MongoDB connection string.

## Solution

### Option 1: Use MongoDB Atlas (Recommended)

1. Go to [MongoDB Atlas](https://www.mongodb.com/cloud/atlas/register)
2. Create a free account
3. Create a free cluster (M0)
4. Click "Connect" on your cluster
5. Choose "Connect your application"
6. Copy the connection string (it will look like):
   ```
   mongodb+srv://<username>:<password>@cluster0.xxxxx.mongodb.net/?retryWrites=true&w=majority
   ```
7. Replace `<username>` and `<password>` with your database user credentials
8. Add database name: `/lottery_platform` before the `?`
9. Update your `backend/.env` file:
   ```env
   MONGODB_URI=mongodb+srv://yourusername:yourpassword@cluster0.xxxxx.mongodb.net/lottery_platform?retryWrites=true&w=majority
   ```

### Option 2: Use Local MongoDB

1. Install MongoDB locally or use Docker:
   ```bash
   docker run -d -p 27017:27017 --name mongodb mongo
   ```

2. Update your `backend/.env` file:
   ```env
   MONGODB_URI=mongodb://localhost:27017/lottery_platform
   ```

### Option 3: Use Docker Compose

If you have Docker, you can use the included `docker-compose.yml`:
```bash
docker-compose up -d mongodb
```

Then update `.env`:
```env
MONGODB_URI=mongodb://localhost:27017/lottery_platform
```

## Important Notes

- **Never commit your `.env` file** - it contains sensitive credentials
- Replace `xxxxx` with your actual cluster name from MongoDB Atlas
- Make sure your MongoDB Atlas IP whitelist includes `0.0.0.0/0` for development (or your specific IP)
- The connection string format must be exact - no extra spaces or characters

## Verify Connection

After updating `.env`, restart your server:
```bash
npm run dev
```

You should see:
```
✅ MongoDB connected successfully
🚀 Server running on port 5000
```

