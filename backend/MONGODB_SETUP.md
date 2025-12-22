# MongoDB Setup Guide

## Option 1: MongoDB Atlas (Cloud - Recommended for Development)

**Easiest option - No installation required!**

1. Go to [MongoDB Atlas](https://www.mongodb.com/cloud/atlas/register)
2. Create a free account
3. Create a free cluster (M0 - Free tier)
4. Create a database user
5. Whitelist your IP (or use `0.0.0.0/0` for development)
6. Get connection string and update `.env`:

```env
MONGODB_URI=mongodb+srv://username:password@cluster0.xxxxx.mongodb.net/lottery_platform?retryWrites=true&w=majority
```

## Option 2: Install MongoDB Locally (Windows)

### Download and Install

1. Download MongoDB Community Server:
   - Visit: https://www.mongodb.com/try/download/community
   - Select: Windows, MSI package
   - Download and run installer

2. During installation:
   - Choose "Complete" installation
   - Check "Install MongoDB as a Service"
   - Check "Install MongoDB Compass" (GUI tool)

3. After installation, MongoDB will run as a Windows service automatically

### Verify Installation

```powershell
# Check if MongoDB service is running
Get-Service MongoDB

# If not running, start it
Start-Service MongoDB
```

### Update .env

```env
MONGODB_URI=mongodb://localhost:27017/lottery_platform
```

## Option 3: Use Docker (If you have Docker installed)

```powershell
# Pull MongoDB image
docker pull mongo

# Run MongoDB container
docker run -d -p 27017:27017 --name mongodb mongo

# Update .env
MONGODB_URI=mongodb://localhost:27017/lottery_platform
```

## Option 4: Manual MongoDB Installation (Advanced)

If MongoDB is installed but not in PATH:

1. Find MongoDB installation directory (usually `C:\Program Files\MongoDB\Server\7.0\bin`)
2. Add to PATH:
   ```powershell
   # Add to PATH temporarily (current session)
   $env:Path += ";C:\Program Files\MongoDB\Server\7.0\bin"
   
   # Or add permanently via System Properties > Environment Variables
   ```
3. Verify:
   ```powershell
   mongod --version
   ```

## Quick Start (Recommended: MongoDB Atlas)

For fastest setup, use MongoDB Atlas:

1. Sign up at https://www.mongodb.com/cloud/atlas
2. Create free cluster
3. Get connection string
4. Update `backend/.env` with the connection string
5. Run `npm run dev`

No local installation needed!

