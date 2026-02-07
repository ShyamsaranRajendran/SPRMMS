# Backend Production Deployment Script
# This script deploys the backend server using PM2 for production

Write-Host "🚀 Deploying SPRMMS Backend to Production..." -ForegroundColor Cyan

# Check if PM2 is installed
$pm2Installed = Get-Command pm2 -ErrorAction SilentlyContinue

if (-not $pm2Installed) {
    Write-Host "❌ PM2 is not installed. Installing PM2..." -ForegroundColor Yellow
    npm install -g pm2
    
    if ($LASTEXITCODE -ne 0) {
        Write-Host "❌ Failed to install PM2. Please run: npm install -g pm2" -ForegroundColor Red
        exit 1
    }
    Write-Host "✅ PM2 installed successfully!" -ForegroundColor Green
}

# Navigate to backend directory
Set-Location -Path ".\backend"

# Check if .env.production exists
if (-not (Test-Path ".env.production")) {
    Write-Host "❌ .env.production file not found!" -ForegroundColor Red
    Write-Host "Please configure .env.production with your production settings." -ForegroundColor Yellow
    exit 1
}

# Install dependencies
Write-Host "`n📦 Installing production dependencies..." -ForegroundColor Yellow
npm install --production=false

if ($LASTEXITCODE -ne 0) {
    Write-Host "❌ Failed to install dependencies" -ForegroundColor Red
    exit 1
}

# Stop existing PM2 process if running
Write-Host "`n🛑 Stopping existing SPRMMS process..." -ForegroundColor Yellow
pm2 stop sprmms-backend 2>$null
pm2 delete sprmms-backend 2>$null

# Copy production env to .env
Write-Host "`n📝 Configuring production environment..." -ForegroundColor Yellow
Copy-Item ".env.production" ".env" -Force

# Start server with PM2
Write-Host "`n🚀 Starting server with PM2..." -ForegroundColor Green
pm2 start server.js --name sprmms-backend --env production

if ($LASTEXITCODE -eq 0) {
    Write-Host "`n✅ Backend deployed successfully!" -ForegroundColor Green
    Write-Host "`nUseful PM2 Commands:" -ForegroundColor Cyan
    Write-Host "  pm2 logs sprmms-backend    - View logs" -ForegroundColor White
    Write-Host "  pm2 monit                  - Monitor server" -ForegroundColor White
    Write-Host "  pm2 restart sprmms-backend - Restart server" -ForegroundColor White
    Write-Host "  pm2 stop sprmms-backend    - Stop server" -ForegroundColor White
    Write-Host "  pm2 startup                - Enable autostart on boot" -ForegroundColor White
    
    # Save PM2 configuration
    pm2 save
    
    # Display server status
    Write-Host "`n📊 Server Status:" -ForegroundColor Cyan
    pm2 status
}
else {
    Write-Host "`n❌ Failed to start server" -ForegroundColor Red
    exit 1
}

# Go back to root
Set-Location -Path ".."

Write-Host "`n✨ Production deployment complete!" -ForegroundColor Green
