# Windows Setup Guide - Zero-Knowledge Password Vault

This guide provides detailed setup instructions specifically for Windows users.

## 🖥️ System Requirements

### Minimum Requirements
- **Operating System**: Windows 10 (64-bit) or Windows 11
- **RAM**: 4 GB minimum, 8 GB recommended
- **Storage**: 2 GB free space
- **Internet**: Required for initial setup and package downloads

### Required Software
- **Node.js 18+**: [Download from nodejs.org](https://nodejs.org/)
- **Python 3.8+**: [Download from python.org](https://python.org/)
- **Git for Windows**: [Download from git-scm.com](https://git-scm.com/download/win)

## 🚀 Step-by-Step Installation

### Step 1: Install Prerequisites

1. **Install Node.js**
   - Download the Windows Installer (.msi) from [nodejs.org](https://nodejs.org/)
   - Run the installer and follow the setup wizard
   - ✅ Check "Automatically install the necessary tools" if prompted
   - Verify installation: Open Command Prompt and run `node --version`

2. **Install Python**
   - Download Python from [python.org](https://python.org/)
   - ⚠️ **IMPORTANT**: Check "Add Python to PATH" during installation
   - Choose "Install for all users" if you have admin rights
   - Verify installation: Open Command Prompt and run `python --version`

3. **Install Git for Windows**
   - Download from [git-scm.com](https://git-scm.com/download/win)
   - Use default settings during installation
   - Verify installation: Open Command Prompt and run `git --version`

### Step 2: Download the Project

1. **Open Command Prompt**
   - Press `Win + R`, type `cmd`, press Enter
   - Or search for "Command Prompt" in Start Menu

2. **Navigate to your desired directory**
   \`\`\`cmd
   cd C:\Users\%USERNAME%\Documents
   \`\`\`

3. **Clone the repository**
   \`\`\`cmd
   git clone https://github.com/your-username/zero-knowledge-password-vault.git
   cd zero-knowledge-password-vault
   \`\`\`

### Step 3: Automated Setup

1. **Run the setup script**
   \`\`\`cmd
   setup-windows.bat
   \`\`\`
   
   Or double-click `setup-windows.bat` in File Explorer

2. **Wait for completion**
   - The script will check prerequisites
   - Install all dependencies
   - Set up environment files
   - Initialize the database
   - This may take 5-10 minutes depending on your internet speed

3. **Verify setup**
   - Look for "Setup Complete!" message
   - Check that no error messages appeared

### Step 4: Start the Application

1. **Start development servers**
   \`\`\`cmd
   start-dev.bat
   \`\`\`
   
   Or double-click `start-dev.bat` in File Explorer

2. **Access the application**
   - Frontend: http://localhost:3000
   - Backend API: http://localhost:8000
   - API Documentation: http://localhost:8000/docs

## 🔧 Manual Setup (If Automated Setup Fails)

### Frontend Setup
\`\`\`cmd
npm install
\`\`\`

### Backend Setup
\`\`\`cmd
cd backend
python -m pip install --upgrade pip
python -m pip install -r requirements.txt
\`\`\`

### Environment Configuration
\`\`\`cmd
copy .env.example .env
cd backend
copy .env.example .env
\`\`\`

### Database Setup
\`\`\`cmd
cd backend
run-migrations.bat
\`\`\`

## 🐛 Common Issues and Solutions

### Issue: "Python is not recognized"
**Solution:**
1. Reinstall Python with "Add Python to PATH" checked
2. Restart Command Prompt
3. If still not working, manually add Python to PATH:
   - Open System Properties → Advanced → Environment Variables
   - Add Python installation directory to PATH

### Issue: "Node is not recognized"
**Solution:**
1. Reinstall Node.js from nodejs.org
2. Restart Command Prompt
3. Verify with `node --version`

### Issue: "Permission denied" errors
**Solution:**
1. Run Command Prompt as Administrator
2. Right-click Command Prompt → "Run as administrator"
3. Navigate to project directory and try again

### Issue: Port 3000 or 8000 already in use
**Solution:**
1. Check what's using the port:
   \`\`\`cmd
   netstat -ano | findstr :3000
   netstat -ano | findstr :8000
   \`\`\`
2. Kill the process or change ports in configuration

### Issue: Windows Defender blocking files
**Solution:**
1. Add project folder to Windows Defender exclusions
2. Windows Security → Virus & threat protection → Exclusions
3. Add the project folder

### Issue: Database migration fails
**Solution:**
1. Delete the database file:
   \`\`\`cmd
   del backend\zk_vault.db
   \`\`\`
2. Run migrations again:
   \`\`\`cmd
   cd backend
   run-migrations.bat
   \`\`\`

## 🔒 Windows Security Configuration

### Windows Defender
- Add project folder to exclusions to prevent interference
- Allow Node.js and Python through Windows Firewall when prompted

### User Account Control (UAC)
- You may need to run scripts as Administrator
- Right-click batch files → "Run as administrator"

### Firewall Configuration
- Windows may prompt to allow Node.js and Python through firewall
- Click "Allow" for both private and public networks during development

## 📁 File Structure After Setup

\`\`\`
C:\Users\%USERNAME%\Documents\zero-knowledge-password-vault\
├── node_modules\           # Frontend dependencies
├── backend\
│   ├── __pycache__\       # Python cache files
│   ├── alembic\           # Database migrations
│   ├── zk_vault.db        # SQLite database file
│   └── .env               # Backend environment variables
├── .env                   # Frontend environment variables
└── ... (other project files)
\`\`\`

## 🚀 Production Deployment on Windows

### IIS Setup
1. Install IIS with CGI support
2. Configure IIS to serve static files from `out\` directory
3. Set up Python CGI for backend API

### Windows Service
1. Use `nssm` (Non-Sucking Service Manager) to create Windows services
2. Create services for both frontend and backend
3. Configure automatic startup

### Reverse Proxy
1. Use IIS URL Rewrite module
2. Configure reverse proxy rules for API endpoints
3. Serve frontend static files directly

## 📞 Support

If you encounter issues:

1. **Check the troubleshooting section above**
2. **Verify system requirements**
3. **Try manual setup steps**
4. **Check Windows Event Viewer for errors**
5. **Create an issue on GitHub with error details**

## 🎯 Next Steps

After successful setup:

1. **Create your first account** at http://localhost:3000
2. **Set a strong master password** (write it down securely!)
3. **Add your first password entry**
4. **Explore the API documentation** at http://localhost:8000/docs
5. **Read the security documentation** for production deployment

---

**💡 Tip**: Bookmark this guide for future reference and share it with other Windows users who want to set up the password vault!
