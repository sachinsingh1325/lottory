# MongoDB Connection Check Script
# Run this to verify MongoDB setup

Write-Host "🔍 Checking MongoDB Setup..." -ForegroundColor Cyan
Write-Host ""

# Check if MongoDB is installed locally
Write-Host "1. Checking local MongoDB installation..." -ForegroundColor Yellow
$mongodPath = Get-Command mongod -ErrorAction SilentlyContinue
if ($mongodPath) {
    Write-Host "   ✅ MongoDB found at: $($mongodPath.Source)" -ForegroundColor Green
    $version = & mongod --version 2>&1 | Select-String "version"
    Write-Host "   $version" -ForegroundColor Gray
} else {
    Write-Host "   ❌ MongoDB not found in PATH" -ForegroundColor Red
    Write-Host "   💡 Install MongoDB or use MongoDB Atlas (cloud)" -ForegroundColor Yellow
}

Write-Host ""

# Check MongoDB service
Write-Host "2. Checking MongoDB Windows Service..." -ForegroundColor Yellow
$service = Get-Service -Name MongoDB -ErrorAction SilentlyContinue
if ($service) {
    if ($service.Status -eq 'Running') {
        Write-Host "   ✅ MongoDB service is running" -ForegroundColor Green
    } else {
        Write-Host "   ⚠️  MongoDB service exists but is not running" -ForegroundColor Yellow
        Write-Host "   💡 Start it with: Start-Service MongoDB" -ForegroundColor Yellow
    }
} else {
    Write-Host "   ℹ️  MongoDB service not found (may be using different setup)" -ForegroundColor Gray
}

Write-Host ""

# Check .env file
Write-Host "3. Checking .env file..." -ForegroundColor Yellow
if (Test-Path ".env") {
    Write-Host "   ✅ .env file exists" -ForegroundColor Green
    
    # Read .env and check for MongoDB URI
    $envContent = Get-Content ".env" -Raw
    if ($envContent -match "MONGODB_URI=(.+)") {
        $mongoUri = $matches[1].Trim()
        if ($mongoUri -match "mongodb\+srv://") {
            Write-Host "   ✅ Using MongoDB Atlas (cloud)" -ForegroundColor Green
            Write-Host "   💡 Connection string found (Atlas)" -ForegroundColor Gray
        } elseif ($mongoUri -match "mongodb://") {
            Write-Host "   ✅ Using local MongoDB" -ForegroundColor Green
            $displayUri = if ($mongoUri.Length -gt 50) { $mongoUri.Substring(0, 50) + "..." } else { $mongoUri }
            Write-Host "   💡 Connection string: $displayUri" -ForegroundColor Gray
        }
    } else {
        Write-Host "   ⚠️  MONGODB_URI not found in .env" -ForegroundColor Yellow
    }
} else {
    Write-Host "   ❌ .env file not found" -ForegroundColor Red
    Write-Host "   💡 Create .env file from env.template" -ForegroundColor Yellow
    Write-Host "   💡 Command: copy env.template .env" -ForegroundColor Yellow
}

Write-Host ""

# Test connection (if Node.js is available)
Write-Host "4. Testing MongoDB connection..." -ForegroundColor Yellow
if (Get-Command node -ErrorAction SilentlyContinue) {
    $testScriptContent = @'
const mongoose = require('mongoose');
require('dotenv').config();
const uri = process.env.MONGODB_URI || 'mongodb://localhost:27017/lottery_platform';
mongoose.connect(uri, { serverSelectionTimeoutMS: 5000 })
  .then(() => { console.log('✅ Connection successful'); process.exit(0); })
  .catch(err => { console.log('❌ Connection failed:', err.message); process.exit(1); });
'@
    
    $testScriptContent | Out-File -FilePath "test-connection.js" -Encoding utf8 -NoNewline
    try {
        $result = & node test-connection.js 2>&1
        if ($LASTEXITCODE -eq 0) {
            Write-Host "   $result" -ForegroundColor Green
        } else {
            Write-Host "   $result" -ForegroundColor Red
        }
    } catch {
        Write-Host "   ⚠️  Could not test connection" -ForegroundColor Yellow
    } finally {
        if (Test-Path "test-connection.js") {
            Remove-Item "test-connection.js" -ErrorAction SilentlyContinue
        }
    }
} else {
    Write-Host "   ℹ️  Node.js not found, skipping connection test" -ForegroundColor Gray
}

Write-Host ""
Write-Host "📖 For setup instructions, see:" -ForegroundColor Cyan
Write-Host "   - MONGODB_SETUP.md (detailed MongoDB setup)" -ForegroundColor White
Write-Host "   - QUICK_START.md (quick start guide)" -ForegroundColor White
Write-Host ""
