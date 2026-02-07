# Test Runner Script
# PowerShell script to run tests with proper setup

Write-Host "=====================================" -ForegroundColor Cyan
Write-Host "  SPRMMS Backend Test Suite Runner  " -ForegroundColor Cyan
Write-Host "=====================================" -ForegroundColor Cyan
Write-Host ""

# Check if node_modules exists
if (-not (Test-Path "node_modules")) {
    Write-Host "[!] node_modules not found. Installing dependencies..." -ForegroundColor Yellow
    npm install
}

# Check if test dependencies are installed
$testDeps = @("jest", "supertest", "mongodb-memory-server")
$needsInstall = $false

foreach ($dep in $testDeps) {
    if (-not (Test-Path "node_modules/$dep")) {
        $needsInstall = $true
        break
    }
}

if ($needsInstall) {
    Write-Host "[!] Test dependencies not found. Installing..." -ForegroundColor Yellow
    npm install --save-dev jest supertest mongodb-memory-server
}

Write-Host ""
Write-Host "Select test option:" -ForegroundColor Green
Write-Host "  1. Run all tests" -ForegroundColor White
Write-Host "  2. Run mark entry tests only" -ForegroundColor White
Write-Host "  3. Run report generation tests only" -ForegroundColor White
Write-Host "  4. Run integration tests only" -ForegroundColor White
Write-Host "  5. Run with coverage report" -ForegroundColor White
Write-Host "  6. Run in watch mode" -ForegroundColor White
Write-Host ""

$choice = Read-Host "Enter your choice (1-6)"

switch ($choice) {
    "1" {
        Write-Host "`n[*] Running all tests..." -ForegroundColor Cyan
        npm test
    }
    "2" {
        Write-Host "`n[*] Running mark entry tests..." -ForegroundColor Cyan
        npm test -- tests/markEntry.test.js
    }
    "3" {
        Write-Host "`n[*] Running report generation tests..." -ForegroundColor Cyan
        npm test -- tests/reportGeneration.test.js
    }
    "4" {
        Write-Host "`n[*] Running integration tests..." -ForegroundColor Cyan
        npm test -- tests/integration.test.js
    }
    "5" {
        Write-Host "`n[*] Running tests with coverage..." -ForegroundColor Cyan
        npm test -- --coverage
        Write-Host "`n[✓] Coverage report generated in ./coverage directory" -ForegroundColor Green
    }
    "6" {
        Write-Host "`n[*] Running tests in watch mode..." -ForegroundColor Cyan
        Write-Host "[i] Press Ctrl+C to exit watch mode" -ForegroundColor Yellow
        npm test -- --watch
    }
    default {
        Write-Host "`n[X] Invalid choice. Running all tests by default..." -ForegroundColor Red
        npm test
    }
}

Write-Host ""
Write-Host "=====================================" -ForegroundColor Cyan
Write-Host "         Test Run Complete          " -ForegroundColor Cyan
Write-Host "=====================================" -ForegroundColor Cyan
