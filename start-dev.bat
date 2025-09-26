@echo off
setlocal enabledelayedexpansion

echo ========================================
echo Zero-Knowledge Password Vault
echo Windows Development Server
echo ========================================
echo.

REM Check if Node.js is installed
node --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ERROR: Node.js is not installed or not in PATH
    echo Please run setup-windows.bat first
    pause
    exit /b 1
)

REM Check if Python is installed
python --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ERROR: Python is not installed or not in PATH
    echo Please run setup-windows.bat first
    pause
    exit /b 1
)

REM Check if dependencies are installed
if not exist "node_modules" (
    echo ERROR: Frontend dependencies not installed
    echo Please run setup-windows.bat first
    pause
    exit /b 1
)

if not exist "backend\venv" (
    if not exist "backend\requirements.txt" (
        echo ERROR: Backend dependencies not found
        echo Please run setup-windows.bat first
        pause
        exit /b 1
    )
)

echo Starting development servers...
echo.
echo Frontend will be available at: http://localhost:3000
echo Backend API will be available at: http://localhost:8000
echo API Documentation will be available at: http://localhost:8000/docs
echo.
echo Press Ctrl+C to stop both servers
echo.

REM Start backend in background
echo Starting backend server...
start /b cmd /c "cd backend && python -m uvicorn main:app --reload --host 0.0.0.0 --port 8000"

REM Wait for backend to start
timeout /t 3 /nobreak >nul

REM Start frontend (this will block)
echo Starting frontend server...
call npm run dev

echo.
echo Development servers stopped.
pause
