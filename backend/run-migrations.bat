@echo off
echo ========================================
echo Database Migration Script
echo Zero-Knowledge Password Vault
echo ========================================
echo.

REM Check if Python is installed
python --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ERROR: Python is not installed or not in PATH
    echo Please install Python and run setup-windows.bat
    pause
    exit /b 1
)

REM Check if we're in the backend directory
if not exist "alembic.ini" (
    echo ERROR: This script must be run from the backend directory
    echo Current directory: %cd%
    pause
    exit /b 1
)

echo [1/4] Checking Alembic installation...
python -c "import alembic" 2>nul
if %errorlevel% neq 0 (
    echo ERROR: Alembic is not installed
    echo Please run: pip install alembic
    pause
    exit /b 1
)
echo ✓ Alembic found

echo [2/4] Checking Alembic configuration...
if not exist "alembic" (
    echo Initializing Alembic...
    call python -m alembic init alembic
    if %errorlevel% neq 0 (
        echo ERROR: Failed to initialize Alembic
        pause
        exit /b 1
    )
    echo ✓ Alembic initialized
) else (
    echo ✓ Alembic directory exists
)

echo [3/4] Checking for initial migration...
if not exist "alembic\versions\001_initial_migration.py" (
    echo Creating initial migration...
    call python -m alembic revision --autogenerate -m "Initial migration: Create users and vault_entries tables"
    if %errorlevel% neq 0 (
        echo ERROR: Failed to create initial migration
        pause
        exit /b 1
    )
    echo ✓ Initial migration created
) else (
    echo ✓ Initial migration exists
)

echo [4/4] Running database migrations...
call python -m alembic upgrade head
if %errorlevel% neq 0 (
    echo ERROR: Database migrations failed
    echo Please check your database configuration in .env
    pause
    exit /b 1
)
echo ✓ Database migrations completed

echo.
echo Migration Status:
call python -m alembic current
echo.
call python -m alembic history --verbose

echo.
echo ========================================
echo Database setup complete!
echo ========================================
pause
