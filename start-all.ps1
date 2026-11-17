# CampusOps 1-Click Startup Script for PowerShell
Write-Host "========================================================" -ForegroundColor Cyan
Write-Host "   Starting CampusOps Microservices & Web Frontend" -ForegroundColor Cyan
Write-Host "========================================================" -ForegroundColor Cyan
Write-Host ""

Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$PSScriptRoot\user-service'; Write-Host '>>> User Service (Port 5001)' -ForegroundColor Green; node src/server.js"
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$PSScriptRoot\ticket-service'; Write-Host '>>> Ticket Service (Port 5002)' -ForegroundColor Green; node src/server.js"
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$PSScriptRoot\frontend'; Write-Host '>>> Frontend Web App (Port 3000)' -ForegroundColor Green; npm run dev"

Write-Host "All 3 services launched!" -ForegroundColor Green
Write-Host "- User Service:   http://localhost:5001/health"
Write-Host "- Ticket Service: http://localhost:5002/health"
Write-Host "- Web Browser:    http://localhost:3000" -ForegroundColor Yellow
Write-Host ""
