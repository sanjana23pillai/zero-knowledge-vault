# Setup Guide - Zero-Knowledge Password Vault

This guide will help you set up the Zero-Knowledge Password Vault on your local machine for development.

## Prerequisites

Before you begin, ensure you have the following installed:

### Required Software

1. **Node.js** (version 18 or higher)
   - Download from: https://nodejs.org/
   - Verify installation: `node --version`

2. **Python** (version 3.8 or higher)
   - Download from: https://python.org/
   - Verify installation: `python --version` or `python3 --version`

3. **Git**
   - Download from: https://git-scm.com/
   - Verify installation: `git --version`

### Optional (Recommended for Production)

4. **PostgreSQL** (version 12 or higher)
   - Download from: https://postgresql.org/
   - For development, SQLite will be used automatically

## Quick Setup

### Option 1: Automated Setup (Recommended)

#### Windows
1. Open Command Prompt or PowerShell
2. Navigate to the project directory
3. Run: `start-dev.bat`

#### macOS/Linux
1. Open Terminal
2. Navigate to the project directory
3. Run: `chmod +x start-dev.sh && ./start-dev.sh`

The automated setup will:
- Install all dependencies
- Set up the database
- Start both frontend and backend servers

### Option 2: Manual Setup

If the automated setup doesn't work, follow these steps:

#### Step 1: Clone the Repository
\`\`\`bash
git clone <your-repository-url>
cd zero-knowledge-password-vault
\`\`\`

#### Step 2: Install Frontend Dependencies
\`\`\`bash
npm install
\`\`\`

#### Step 3: Install Backend Dependencies
\`\`\`bash
cd backend
pip install -r requirements.txt
# or on some systems:
pip3 install -r requirements.txt
\`\`\`

#### Step 4: Set Up Environment Variables
\`\`\`bash
# Copy environment files
cp .env.example .env
cp backend/.env.example backend/.env
\`\`\`

Edit the `.env` files with your preferred settings.

#### Step 5: Initialize Database
\`\`\`bash
cd backend
python -m alembic upgrade head
# or on some systems:
python3 -m alembic upgrade head
\`\`\`

#### Step 6: Start the Servers

**Terminal 1 (Backend):**
\`\`\`bash
cd backend
python -m uvicorn main:app --reload --host 0.0.0.0 --port 8000
\`\`\`

**Terminal 2 (Frontend):**
\`\`\`bash
npm run dev
\`\`\`

## Accessing the Application

Once both servers are running:

- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:8000
- **API Documentation**: http://localhost:8000/docs

## Troubleshooting

### Common Issues

#### 1. Port Already in Use
If you get a "port already in use" error:

**Frontend (port 3000):**
\`\`\`bash
# Kill process using port 3000
npx kill-port 3000
# Or use a different port
npm run dev -- -p 3001
\`\`\`

**Backend (port 8000):**
\`\`\`bash
# Kill process using port 8000
# Windows:
netstat -ano | findstr :8000
taskkill /PID <PID> /F

# macOS/Linux:
lsof -ti:8000 | xargs kill -9
\`\`\`

#### 2. Python Module Not Found
If you get "module not found" errors:

\`\`\`bash
# Make sure you're in the backend directory
cd backend

# Install dependencies again
pip install -r requirements.txt

# If using virtual environment:
python -m venv venv
# Windows:
venv\Scripts\activate
# macOS/Linux:
source venv/bin/activate
pip install -r requirements.txt
\`\`\`

#### 3. Database Connection Issues
If the database won't connect:

1. Check that PostgreSQL is running (if using PostgreSQL)
2. Verify database credentials in `backend/.env`
3. For development, you can use SQLite by changing the DATABASE_URL:
   \`\`\`env
   DATABASE_URL=sqlite+aiosqlite:///./vault.db
   \`\`\`

#### 4. CORS Issues
If you get CORS errors in the browser:

1. Check that the backend is running on port 8000
2. Verify CORS_ORIGINS in `backend/.env` includes your frontend URL
3. Make sure NEXT_PUBLIC_API_URL in `.env` points to the correct backend URL

#### 5. Crypto API Issues
If you get WebCrypto errors:

1. Make sure you're accessing the site via HTTPS or localhost
2. Use a modern browser (Chrome 60+, Firefox 57+, Safari 11+)
3. Check browser console for specific crypto errors

### Environment-Specific Issues

#### Windows
- Use `python` instead of `python3`
- Use `pip` instead of `pip3`
- If you get execution policy errors, run PowerShell as Administrator and run:
  ```powershell
  Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser
  \`\`\`

#### macOS
- You might need to use `python3` and `pip3`
- If you get permission errors, use `sudo` or install Python via Homebrew
- Install Xcode Command Line Tools if needed: `xcode-select --install`

#### Linux
- You might need to use `python3` and `pip3`
- Install Python dev headers: `sudo apt-get install python3-dev` (Ubuntu/Debian)
- Install build tools: `sudo apt-get install build-essential`

## Development Workflow

### Making Changes

1. **Frontend changes**: Saved automatically, hot reload enabled
2. **Backend changes**: Saved automatically, server restarts automatically
3. **Database changes**: Create new migration with Alembic

### Database Migrations

When you change database models:

\`\`\`bash
cd backend
# Create a new migration
python -m alembic revision --autogenerate -m "Description of changes"
# Apply the migration
python -m alembic upgrade head
\`\`\`

### Testing

\`\`\`bash
# Frontend tests (if added)
npm test

# Backend tests
cd backend
python -m pytest
\`\`\`

## Production Deployment

For production deployment, see the main README.md file for detailed instructions on deploying to various platforms.

## Getting Help

If you're still having issues:

1. Check the [Issues](https://github.com/your-repo/issues) page
2. Create a new issue with:
   - Your operating system
   - Node.js and Python versions
   - Full error messages
   - Steps you've already tried

## Next Steps

Once you have the application running:

1. Create your first account
2. Add some test passwords
3. Explore the codebase
4. Read the security documentation
5. Consider contributing improvements!
