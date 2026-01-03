# Quick IP Address Update Script
# Run this to automatically update the API URL with your current IP

Write-Host "🔧 API URL Configuration Helper" -ForegroundColor Green
Write-Host ""

# Get local IP addresses
Write-Host "📡 Detecting your local IP addresses..." -ForegroundColor Cyan
$ips = Get-NetIPAddress -AddressFamily IPv4 | Where-Object {$_.InterfaceAlias -notlike "*Loopback*" -and $_.InterfaceAlias -notlike "*VirtualBox*"}

Write-Host ""
Write-Host "Found IP addresses:" -ForegroundColor Yellow
$i = 1
$ipList = @()
foreach ($ip in $ips) {
    Write-Host "$i. $($ip.IPAddress) ($($ip.InterfaceAlias))" -ForegroundColor White
    $ipList += $ip.IPAddress
    $i++
}

if ($ipList.Count -eq 0) {
    Write-Host "❌ No valid IP addresses found!" -ForegroundColor Red
    Write-Host "Make sure you're connected to a network." -ForegroundColor Yellow
    exit
}

Write-Host ""
$choice = Read-Host "Select IP address to use (1-$($ipList.Count))"
$selectedIP = $ipList[[int]$choice - 1]

if (-not $selectedIP) {
    Write-Host "❌ Invalid selection!" -ForegroundColor Red
    exit
}

Write-Host ""
Write-Host "✅ Selected IP: $selectedIP" -ForegroundColor Green

# Update the API file
$apiFilePath = ".\mobile\src\services\api.js"
if (Test-Path $apiFilePath) {
    $content = Get-Content $apiFilePath -Raw
    $newContent = $content -replace "const API_URL = 'http://[^:]+:", "const API_URL = 'http://${selectedIP}:"
    
    Set-Content -Path $apiFilePath -Value $newContent
    
    Write-Host ""
    Write-Host "✅ Updated API URL to: http://${selectedIP}:5000/api" -ForegroundColor Green
    Write-Host ""
    Write-Host "🎉 Configuration complete!" -ForegroundColor Cyan
    Write-Host ""
    Write-Host "Next steps:" -ForegroundColor Yellow
    Write-Host "1. Make sure backend is running (cd backend; npm run dev)" -ForegroundColor White
    Write-Host "2. Start the mobile app (cd mobile; npm run android)" -ForegroundColor White
} else {
    Write-Host "❌ Could not find api.js file!" -ForegroundColor Red
    Write-Host "Make sure you're running this from the Review folder" -ForegroundColor Yellow
}

Write-Host ""
Write-Host "Press any key to exit..." -ForegroundColor Gray
$null = $Host.UI.RawUI.ReadKey("NoEcho,IncludeKeyDown")
