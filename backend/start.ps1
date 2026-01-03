# SPRMMS Backend Startup Script
Write-Host "🚀 Starting SPRMMS Backend Server..." -ForegroundColor Green
Write-Host ""

# Check if node_modules exists
if (-Not (Test-Path "node_modules")) {
    Write-Host "📦 Installing dependencies..." -ForegroundColor Yellow
    npm install
    Write-Host ""
}

# Check if MongoDB is running
Write-Host "🔍 Checking MongoDB..." -ForegroundColor Cyan
$mongoService = Get-Service -Name MongoDB -ErrorAction SilentlyContinue

if ($mongoService -eq $null) {
    Write-Host "⚠️  MongoDB service not found. Attempting to start mongod..." -ForegroundColor Yellow
    Start-Process mongod -WindowStyle Hidden
} elseif ($mongoService.Status -ne 'Running') {
    Write-Host "⚙️  Starting MongoDB service..." -ForegroundColor Yellow
    Start-Service -Name MongoDB
}

Write-Host "✅ MongoDB is ready!" -ForegroundColor Green
Write-Host ""

# Ask if user wants to seed database
$seed = Read-Host "Do you want to reset database with dummy data? (y/n)"
if ($seed -eq 'y' -or $seed -eq 'Y') {
    Write-Host "🌱 Seeding database..." -ForegroundColor Yellow
    npm run seed
    Write-Host ""
}

# Get local IP address
Write-Host "📡 Your local IP addresses:" -ForegroundColor Cyan
Get-NetIPAddress -AddressFamily IPv4 | Where-Object {$_.InterfaceAlias -notlike "*Loopback*"} | ForEach-Object {
    Write-Host "   - $($_.IPAddress)" -ForegroundColor White
}
Write-Host ""
Write-Host "⚠️  UPDATE mobile/src/services/api.js with one of these IPs!" -ForegroundColor Yellow
Write-Host ""

# Start the server
Write-Host "🚀 Starting backend server on port 5000..." -ForegroundColor Green
Write-Host "Press Ctrl+C to stop the server" -ForegroundColor Gray
Write-Host ""
npm run dev
