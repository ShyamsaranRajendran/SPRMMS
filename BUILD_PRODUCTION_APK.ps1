# Build Production APK Script for SPRMMS Mobile App
# This builds a production-ready APK with production environment configuration

Write-Host "🏗️  Building Production APK for SPRMMS Mobile App..." -ForegroundColor Green

# Navigate to project root
$projectRoot = Get-Location

# Step 1: Verify production environment configuration
Write-Host "`n📝 Step 1: Verifying production configuration..." -ForegroundColor Yellow
$envProdPath = ".\src\config\env.production.js"

if (-not (Test-Path $envProdPath)) {
    Write-Host "❌ env.production.js not found!" -ForegroundColor Red
    Write-Host "Please create src/config/env.production.js with your production API URL." -ForegroundColor Yellow
    exit 1
}

# Check if production API URL is configured
$envContent = Get-Content $envProdPath -Raw
if ($envContent -match "your-production-domain.com") {
    Write-Host "⚠️  WARNING: Production API URL is not configured!" -ForegroundColor Yellow
    Write-Host "Please update API_BASE_URL in src/config/env.production.js" -ForegroundColor Yellow
    $continue = Read-Host "Continue anyway? (y/N)"
    if ($continue -ne 'y' -and $continue -ne 'Y') {
        Write-Host "Build cancelled." -ForegroundColor Red
        exit 0
    }
}

Write-Host "✅ Production configuration verified" -ForegroundColor Green

# Step 2: Install dependencies
Write-Host "`n📦 Step 2: Installing dependencies..." -ForegroundColor Yellow
npm install

if ($LASTEXITCODE -ne 0) {
    Write-Host "❌ Failed to install dependencies" -ForegroundColor Red
    exit 1
}

# Step 3: Clean previous builds
Write-Host "`n🧹 Step 3: Cleaning previous builds..." -ForegroundColor Yellow
if (Test-Path ".\android\app\build") {
    Remove-Item ".\android\app\build" -Recurse -Force
    Write-Host "✅ Previous build files cleaned" -ForegroundColor Green
}

# Step 4: Build Release APK
Write-Host "`n🔨 Step 4: Building Release APK..." -ForegroundColor Yellow
Write-Host "This may take several minutes..." -ForegroundColor Gray

Set-Location -Path ".\android"

# Run Gradle build for release
.\gradlew assembleRelease

$buildSuccess = $LASTEXITCODE -eq 0

Set-Location -Path $projectRoot

# Step 5: Check build result
if ($buildSuccess) {
    Write-Host "`n✅ Build successful!" -ForegroundColor Green
    
    $apkPath = ".\android\app\build\outputs\apk\release\app-release.apk"
    $outputApk = ".\SPRMMS-Mobile-Production.apk"
    
    if (Test-Path $apkPath) {
        # Copy APK to root folder
        Copy-Item $apkPath $outputApk -Force
        
        $apkSize = (Get-Item $outputApk).Length / 1MB
        
        Write-Host "`n📱 APK Information:" -ForegroundColor Cyan
        Write-Host "   Location: $outputApk" -ForegroundColor White
        Write-Host "   Size: $([math]::Round($apkSize, 2)) MB" -ForegroundColor White
        Write-Host "`n🎉 Production APK is ready for distribution!" -ForegroundColor Green
        
        # Ask if user wants to open the folder
        $openFolder = Read-Host "`nOpen folder containing APK? (Y/n)"
        if ($openFolder -ne 'n' -and $openFolder -ne 'N') {
            explorer.exe /select,$outputApk
        }
    }
    else {
        Write-Host "❌ APK file not found at expected location" -ForegroundColor Red
    }
}
else {
    Write-Host "`n❌ Build failed!" -ForegroundColor Red
    Write-Host "Check the error messages above for details." -ForegroundColor Yellow
    exit 1
}

Write-Host "`n📋 Next Steps:" -ForegroundColor Cyan
Write-Host "   1. Test the APK on a device: adb install $outputApk" -ForegroundColor White
Write-Host "   2. Verify app connects to production backend" -ForegroundColor White
Write-Host "   3. Distribute APK to users" -ForegroundColor White
