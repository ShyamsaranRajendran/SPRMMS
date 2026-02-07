# Generate and View Sample PDF Report
# Quick script to generate a sample PDF report and open it

Write-Host "📊 SPRMMS - Sample PDF Report Generator" -ForegroundColor Cyan
Write-Host "=" * 50 -ForegroundColor Gray
Write-Host ""

# Run the Node.js script
node generateSampleReport.js

Write-Host ""
Write-Host "=" * 50 -ForegroundColor Gray
Write-Host "✅ Done! Check the PDF that opened." -ForegroundColor Green
Write-Host ""
Write-Host "💡 Tip: The PDF is saved as 'output.pdf' in the backend folder" -ForegroundColor Yellow
Write-Host ""
