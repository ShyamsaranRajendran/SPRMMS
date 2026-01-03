# 🎯 Complete SPRMMS Startup
Write-Host "================================" -ForegroundColor Cyan
Write-Host "  SPRMMS - Quick Start" -ForegroundColor Green
Write-Host "================================" -ForegroundColor Cyan
Write-Host ""

# Function to start backend
function Start-Backend {
    Write-Host "Starting Backend Server..." -ForegroundColor Yellow
    Start-Process powershell -ArgumentList "-NoExit", "-File", ".\backend\start.ps1"
    Start-Sleep -Seconds 3
}

# Function to start mobile
function Start-Mobile {
    Write-Host "Starting Mobile App..." -ForegroundColor Yellow
    Start-Process powershell -ArgumentList "-NoExit", "-File", ".\mobile\start.ps1"
}

# Main menu
Write-Host "What would you like to do?" -ForegroundColor Cyan
Write-Host ""
Write-Host "1. Start Backend Server" -ForegroundColor White
Write-Host "2. Start Mobile App" -ForegroundColor White
Write-Host "3. Start Both (Recommended)" -ForegroundColor White
Write-Host "4. Exit" -ForegroundColor White
Write-Host ""

$choice = Read-Host "Enter your choice (1-4)"

switch ($choice) {
    "1" {
        Start-Backend
    }
    "2" {
        Start-Mobile
    }
    "3" {
        Write-Host ""
        Write-Host "🚀 Starting both Backend and Mobile App..." -ForegroundColor Green
        Write-Host ""
        Start-Backend
        Start-Sleep -Seconds 2
        Start-Mobile
        Write-Host ""
        Write-Host "✅ Both services starting in separate windows!" -ForegroundColor Green
        Write-Host "Press any key to exit this window..." -ForegroundColor Gray
        $null = $Host.UI.RawUI.ReadKey("NoEcho,IncludeKeyDown")
    }
    default {
        Write-Host "Goodbye! 👋" -ForegroundColor Green
        exit
    }
}
