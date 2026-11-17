@echo off
title CampusOps Launcher
echo ========================================================
echo   Starting CampusOps Microservices & Web Frontend
echo ========================================================
echo.

start "CampusOps - User Service [Port 5001]" cmd /k "cd /d %~dp0user-service && node src/server.js"
start "CampusOps - Ticket Service [Port 5002]" cmd /k "cd /d %~dp0ticket-service && node src/server.js"
start "CampusOps - Frontend Web [Port 3000]" cmd /k "cd /d %~dp0frontend && npm run dev"

echo.
echo All services launched in separate windows!
echo - User Service:   http://localhost:5001/health
echo - Ticket Service: http://localhost:5002/health
echo - Web Browser:    http://localhost:3000
echo.
