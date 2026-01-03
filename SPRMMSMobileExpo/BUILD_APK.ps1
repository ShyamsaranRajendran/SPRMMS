# Build APK Script for SPRMMS Mobile App
Write-Host "Building APK for SPRMMS Mobile App..." -ForegroundColor Green

# Navigate to android folder
Set-Location -Path ".\android"

# Build release APK
Write-Host "`nRunning Gradle build..." -ForegroundColor Yellow
.\gradlew assembleRelease

# Check if build was successful
if ($LASTEXITCODE -eq 0) {
    Write-Host "`n✓ Build successful!" -ForegroundColor Green
    Write-Host "`nAPK Location:" -ForegroundColor Cyan
    Write-Host ".\android\app\build\outputs\apk\release\app-release.apk" -ForegroundColor White
    
    # Copy APK to root folder for easy access
    Copy-Item ".\app\build\outputs\apk\release\app-release.apk" "..\SPRMMS-Mobile.apk" -Force
    Write-Host "`nAPK copied to: .\SPRMMS-Mobile.apk" -ForegroundColor Cyan
}
else {
    Write-Host "`n✗ Build failed!" -ForegroundColor Red
}

# Go back to root
Set-Location -Path ".."
