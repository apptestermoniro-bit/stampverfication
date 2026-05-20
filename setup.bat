@echo off
REM Colors and setup for Windows batch
setlocal enabledelayedexpansion

echo.
echo ===== Stamp Verification System Setup =====
echo.

REM Check if Node.js is installed
where node >nul 2>nul
if %ERRORLEVEL% neq 0 (
    echo [ERROR] Node.js is not installed. Please install Node.js first.
    pause
    exit /b 1
)

echo [OK] Node.js is installed
for /f "tokens=*" %%i in ('node -v') do echo Node version: %%i
for /f "tokens=*" %%i in ('npm -v') do echo npm version: %%i
echo.

REM Setup Backend
echo Setting up Backend...
cd backend

if not exist "node_modules" (
    echo Installing backend dependencies...
    call npm install
) else (
    echo [OK] Backend dependencies already installed
)

REM Initialize database
echo Initializing database...
call npm run init-db

echo [OK] Backend setup complete
echo.

REM Setup Frontend
cd ..\frontend
echo Setting up Frontend...

if not exist "node_modules" (
    echo Installing frontend dependencies...
    call npm install
) else (
    echo [OK] Frontend dependencies already installed
)

echo [OK] Frontend setup complete
echo.

echo ===== Setup Complete =====
echo.
echo To start the application:
echo   Backend: cd backend ^&^& npm run dev
echo   Frontend: cd frontend ^&^& npm start
echo.
echo Default credentials:
echo   Username: admin
echo   Password: admin123
echo.
echo URLs:
echo   Frontend: http://localhost:3000
echo   Backend: http://localhost:5000
echo.
pause
