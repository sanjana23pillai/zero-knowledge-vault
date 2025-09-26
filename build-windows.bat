@echo off
echo ========================================
echo Building Zero-Knowledge Password Vault
echo Windows Production Build
echo ========================================
echo.

REM Check prerequisites
node --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ERROR: Node.js not found
    pause
    exit /b 1
)

python --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ERROR: Python not found
    pause
    exit /b 1
)

echo [1/4] Installing production dependencies...
call npm ci --only=production
if %errorlevel% neq 0 (
    echo ERROR: Failed to install frontend dependencies
    pause
    exit /b 1
)

cd backend
call python -m pip install -r requirements.txt --no-dev
if %errorlevel% neq 0 (
    echo ERROR: Failed to install backend dependencies
    pause
    exit /b 1
)
cd ..

echo [2/4] Running database migrations...
cd backend
call python -m alembic upgrade head
if %errorlevel% neq 0 (
    echo WARNING: Database migrations failed
)
cd ..

echo [3/4] Building frontend...
call npm run build
if %errorlevel% neq 0 (
    echo ERROR: Frontend build failed
    pause
    exit /b 1
)

echo [4/4] Running type check...
call npm run type-check
if %errorlevel% neq 0 (
    echo WARNING: Type check failed
)

echo.
echo ========================================
echo Build Complete!
echo ========================================
echo.
echo To start production servers:
echo   Frontend: npm start
echo   Backend:  cd backend && python -m uvicorn main:app --host 0.0.0.0 --port 8000
echo.
pause
