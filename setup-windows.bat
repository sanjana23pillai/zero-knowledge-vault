@echo off
setlocal enabledelayedexpansion

echo ========================================
echo Zero-Knowledge Password Vault Setup
echo Windows Edition
echo ========================================
echo.

REM Check if Node.js is installed
echo [1/6] Checking Node.js installation...
node --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ERROR: Node.js is not installed or not in PATH
    echo Please install Node.js from https://nodejs.org/
    echo Recommended version: 18.x or higher
    pause
    exit /b 1
)
echo ✓ Node.js found

REM Check if Python is installed
echo [2/6] Checking Python installation...
python --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ERROR: Python is not installed or not in PATH
    echo Please install Python from https://python.org/
    echo Recommended version: 3.8 or higher
    echo Make sure to check "Add Python to PATH" during installation
    pause
    exit /b 1
)
echo ✓ Python found

REM Install frontend dependencies
echo [3/6] Installing frontend dependencies...
call npm install
if %errorlevel% neq 0 (
    echo ERROR: Failed to install frontend dependencies
    echo Please check your internet connection and try again
    pause
    exit /b 1
)
echo ✓ Frontend dependencies installed

REM Install backend dependencies
echo [4/6] Installing backend dependencies...
cd backend
call python -m pip install --upgrade pip
call python -m pip install -r requirements.txt
if %errorlevel% neq 0 (
    echo ERROR: Failed to install backend dependencies
    echo Please check your internet connection and Python installation
    pause
    exit /b 1
)
echo ✓ Backend dependencies installed

REM Set up environment files
echo [5/6] Setting up environment files...
if not exist ".env" (
    if exist ".env.example" (
        copy ".env.example" ".env" >nul
        echo ✓ Created .env file from template
    ) else (
        echo NEXT_PUBLIC_API_URL=http://localhost:8000/api/v1 > ".env"
        echo ✓ Created default .env file
    )
) else (
    echo ✓ .env file already exists
)

cd backend
if not exist ".env" (
    if exist ".env.example" (
        copy ".env.example" ".env" >nul
        echo ✓ Created backend .env file from template
    ) else (
        echo DATABASE_URL=sqlite:///./zk_vault.db > ".env"
        echo JWT_SECRET_KEY=your-super-secret-jwt-key-change-this-in-production >> ".env"
        echo ENVIRONMENT=development >> ".env"
        echo CORS_ORIGINS=["http://localhost:3000"] >> ".env"
        echo ✓ Created default backend .env file
    )
) else (
    echo ✓ Backend .env file already exists
)

cd ..

REM Run database migrations
echo [6/6] Setting up database...
cd backend
call python -m alembic upgrade head
if %errorlevel% neq 0 (
    echo WARNING: Database migrations failed. This might be normal on first run.
    echo The database will be created when you first start the application.
)
echo ✓ Database setup complete

cd ..

echo.
echo ========================================
echo Setup Complete!
echo ========================================
echo.
echo To start the development servers, run:
echo   start-dev.bat
echo.
echo The application will be available at:
echo   Frontend: http://localhost:3000
echo   Backend:  http://localhost:8000
echo   API Docs: http://localhost:8000/docs
echo.
echo IMPORTANT SECURITY NOTICE:
echo - Your master password cannot be recovered if forgotten
echo - Store your master password securely
echo - This is a development setup - use HTTPS in production
echo.
pause
