# Zero-Knowledge Password Vault - VS Code Setup Guide

Complete step-by-step guide for setting up and running the Zero-Knowledge Password Vault in Visual Studio Code on Windows.

## 📋 Prerequisites

### Required Software
1. **Windows 10/11** (64-bit)
2. **Visual Studio Code** ([Download](https://code.visualstudio.com/))
3. **Node.js 18+** ([Download](https://nodejs.org/))
   - ⚠️ **Important**: Choose "Add to PATH" during installation
4. **Python 3.8+** ([Download](https://python.org/))
   - ⚠️ **Important**: Check "Add Python to PATH" during installation
5. **Git for Windows** ([Download](https://git-scm.com/download/win))

### Verify Installation
Open Command Prompt and verify:
\`\`\`cmd
node --version
npm --version
python --version
git --version
\`\`\`

## 🚀 Project Setup in VS Code

### Step 1: Clone the Repository
1. Open VS Code
2. Press `Ctrl+Shift+P` to open Command Palette
3. Type "Git: Clone" and select it
4. Enter repository URL: `<your-repo-url>`
5. Choose a folder location
6. Click "Open" when prompted

### Step 2: Install VS Code Extensions
Install these recommended extensions:

**Essential Extensions:**
- **Python** (Microsoft) - Python language support
- **TypeScript and JavaScript Language Features** (Built-in)
- **ES7+ React/Redux/React-Native snippets** (dsznajder)
- **Tailwind CSS IntelliSense** (Bradlc)
- **Auto Rename Tag** (Jun Han)
- **Bracket Pair Colorizer 2** (CoenraadS)
- **GitLens** (GitKraken)

**Optional but Helpful:**
- **Thunder Client** (RangaVadhineni) - API testing
- **SQLite Viewer** (qwtel) - View database files
- **Error Lens** (usernamehw) - Inline error display
- **Prettier** (Prettier) - Code formatting
- **ESLint** (Microsoft) - JavaScript linting

### Step 3: Configure VS Code Settings
1. Press `Ctrl+,` to open Settings
2. Search for "python.defaultInterpreterPath"
3. Set to your Python installation path (usually `C:\Python3X\python.exe`)
4. Search for "typescript.preferences.includePackageJsonAutoImports"
5. Set to "on"

### Step 4: Set Up Integrated Terminal
1. Press `Ctrl+`` (backtick) to open terminal
2. Click the dropdown arrow next to "+" in terminal
3. Select "Command Prompt" as default
4. Verify you're in the project root directory

## 🔧 Project Installation

### Automated Setup (Recommended)
1. In VS Code terminal, run:
   \`\`\`cmd
   setup-windows.bat
   \`\`\`
2. Wait for the script to complete (may take 5-10 minutes)
3. The script will:
   - Install frontend dependencies
   - Install backend dependencies
   - Create environment files
   - Set up SQLite database
   - Run database migrations

### Manual Setup (If Automated Fails)
1. **Install Frontend Dependencies:**
   \`\`\`cmd
   npm install
   \`\`\`

2. **Install Backend Dependencies:**
   \`\`\`cmd
   cd backend
   python -m pip install -r requirements.txt
   cd ..
   \`\`\`

3. **Create Environment Files:**
   \`\`\`cmd
   copy .env.example .env
   cd backend
   copy .env.example .env
   cd ..
   \`\`\`

4. **Set Up Database:**
   \`\`\`cmd
   cd backend
   run-migrations.bat
   cd ..
   \`\`\`

## 🏃‍♂️ Running the Application

### Method 1: Using Batch Script (Recommended)
1. In VS Code terminal:
   \`\`\`cmd
   start-dev.bat
   \`\`\`
2. This opens two new Command Prompt windows:
   - Backend server (http://localhost:8000)
   - Frontend server (http://localhost:3000)

### Method 2: Using VS Code Tasks
1. Press `Ctrl+Shift+P`
2. Type "Tasks: Run Task"
3. Select "Start Development Servers"

### Method 3: Manual Terminal Setup
1. **Split Terminal** (Click split icon in terminal)
2. **Terminal 1 - Backend:**
   \`\`\`cmd
   cd backend
   python -m uvicorn main:app --reload --host 0.0.0.0 --port 8000
   \`\`\`
3. **Terminal 2 - Frontend:**
   \`\`\`cmd
   npm run dev
   \`\`\`

## 🌐 Accessing the Application

Once both servers are running:
- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:8000
- **API Documentation**: http://localhost:8000/docs
- **API Health Check**: http://localhost:8000/api/v1/health

## 🛠️ VS Code Workspace Configuration

### Create Workspace Settings
1. Create `.vscode/settings.json`:
   \`\`\`json
   {
     "python.defaultInterpreterPath": "backend/venv/Scripts/python.exe",
     "python.terminal.activateEnvironment": true,
     "typescript.preferences.includePackageJsonAutoImports": "on",
     "editor.formatOnSave": true,
     "editor.codeActionsOnSave": {
       "source.fixAll.eslint": true
     },
     "files.associations": {
       "*.tsx": "typescriptreact",
       "*.ts": "typescript"
     },
     "emmet.includeLanguages": {
       "typescript": "html",
       "typescriptreact": "html"
     }
   }
   \`\`\`

### Create Launch Configuration
1. Create `.vscode/launch.json`:
   \`\`\`json
   {
     "version": "0.2.0",
     "configurations": [
       {
         "name": "Debug Backend",
         "type": "python",
         "request": "launch",
         "program": "${workspaceFolder}/backend/main.py",
         "console": "integratedTerminal",
         "cwd": "${workspaceFolder}/backend",
         "env": {
           "PYTHONPATH": "${workspaceFolder}/backend"
         }
       },
       {
         "name": "Debug Frontend",
         "type": "node",
         "request": "launch",
         "program": "${workspaceFolder}/node_modules/.bin/next",
         "args": ["dev"],
         "cwd": "${workspaceFolder}",
         "console": "integratedTerminal"
       }
     ]
   }
   \`\`\`

### Create Tasks Configuration
1. Create `.vscode/tasks.json`:
   \`\`\`json
   {
     "version": "2.0.0",
     "tasks": [
       {
         "label": "Start Backend",
         "type": "shell",
         "command": "python",
         "args": ["-m", "uvicorn", "main:app", "--reload", "--host", "0.0.0.0", "--port", "8000"],
         "options": {
           "cwd": "${workspaceFolder}/backend"
         },
         "group": "build",
         "presentation": {
           "echo": true,
           "reveal": "always",
           "focus": false,
           "panel": "new"
         }
       },
       {
         "label": "Start Frontend",
         "type": "shell",
         "command": "npm",
         "args": ["run", "dev"],
         "options": {
           "cwd": "${workspaceFolder}"
         },
         "group": "build",
         "presentation": {
           "echo": true,
           "reveal": "always",
           "focus": false,
           "panel": "new"
         }
       },
       {
         "label": "Start Development Servers",
         "dependsOrder": "parallel",
         "dependsOn": ["Start Backend", "Start Frontend"],
         "group": {
           "kind": "build",
           "isDefault": true
         }
       }
     ]
   }
   \`\`\`

## 🐛 Debugging in VS Code

### Debug Backend (Python)
1. Set breakpoints in Python files
2. Press `F5` or go to Run and Debug
3. Select "Debug Backend"
4. Backend will start in debug mode

### Debug Frontend (Next.js)
1. Set breakpoints in TypeScript/React files
2. Press `F5` or go to Run and Debug
3. Select "Debug Frontend"
4. Frontend will start in debug mode

### Debug Both Simultaneously
1. Start "Debug Backend" first
2. Then start "Debug Frontend"
3. Both will run in debug mode

## 📁 Project Structure in VS Code

\`\`\`
zero-knowledge-password-vault/
├── 📁 .vscode/                          # VS Code configuration
│   ├── settings.json                    # Workspace settings
│   ├── launch.json                      # Debug configurations
│   └── tasks.json                       # Task definitions
│
├── 📁 app/                              # Next.js App Router
│   ├── globals.css                      # Global styles
│   ├── layout.tsx                       # Root layout
│   └── page.tsx                         # Home page
│
├── 📁 components/                       # React Components
│   ├── 📁 auth/                         # Authentication
│   │   ├── login-form.tsx               # Login form
│   │   └── register-form.tsx            # Registration form
│   │
│   ├── 📁 vault/                        # Vault Management
│   │   ├── vault-dashboard.tsx          # Main dashboard
│   │   ├── add-entry-dialog.tsx         # Add password dialog
│   │   ├── edit-entry-dialog.tsx        # Edit password dialog
│   │   ├── entry-card.tsx               # Password entry card
│   │   ├── vault-search.tsx             # Search functionality
│   │   └── change-password-dialog.tsx   # Change master password
│   │
│   ├── 📁 ui/                           # shadcn/ui Components
│   │   └── ... (60+ reusable components)
│   │
│   └── theme-provider.tsx               # Dark/light theme
│
├── 📁 hooks/                            # React Hooks
│   ├── use-auth.tsx                     # Authentication hook
│   ├── use-mobile.ts                    # Mobile detection
│   └── use-toast.ts                     # Toast notifications
│
├── 📁 lib/                              # Utility Libraries
│   ├── api-client.ts                    # HTTP client
│   ├── vault-crypto.ts                  # Client-side crypto
│   └── utils.ts                         # General utilities
│
├── 📁 backend/                          # FastAPI Backend
│   ├── main.py                          # FastAPI app
│   ├── models.py                        # Database models
│   ├── routes.py                        # API endpoints
│   ├── auth.py                          # Authentication
│   ├── database.py                      # Database config
│   ├── schemas.py                       # Pydantic schemas
│   ├── requirements.txt                 # Python dependencies
│   ├── run-migrations.bat               # Windows migration script
│   │
│   └── 📁 alembic/                      # Database Migrations
│       ├── env.py                       # Alembic environment
│       └── 📁 versions/
│           └── 001_initial_migration.py # Initial schema
│
├── 📁 public/                           # Static Assets
│   └── ... (placeholder images)
│
├── 📁 Windows Scripts
│   ├── setup-windows.bat                # Complete setup
│   ├── start-dev.bat                    # Start development
│   └── build-windows.bat                # Build for production
│
└── 📁 Configuration Files
    ├── package.json                     # Node.js dependencies
    ├── tsconfig.json                    # TypeScript config
    ├── next.config.mjs                  # Next.js config
    ├── components.json                  # shadcn/ui config
    ├── .env.example                     # Frontend env template
    └── backend/.env.example             # Backend env template
\`\`\`

## 🔍 Development Workflow

### Daily Development Routine
1. **Open VS Code**
2. **Pull latest changes**: `Ctrl+Shift+P` → "Git: Pull"
3. **Start servers**: Run `start-dev.bat` or use VS Code tasks
4. **Make changes** to code
5. **Test changes** in browser (auto-reload enabled)
6. **Commit changes**: Use VS Code Git integration or terminal

### Hot Reload Features
- **Frontend**: Automatic reload on file changes
- **Backend**: Automatic reload with `--reload` flag
- **Database**: Manual migration required for schema changes

### Testing API Endpoints
1. **Use Thunder Client extension** (recommended)
2. **Or visit**: http://localhost:8000/docs (Swagger UI)
3. **Or use curl/PowerShell** in terminal

## 🚨 Troubleshooting

### Common VS Code Issues

**Python not found:**
1. Install Python with "Add to PATH" checked
2. Restart VS Code
3. Set Python interpreter: `Ctrl+Shift+P` → "Python: Select Interpreter"

**Node.js not found:**
1. Install Node.js from nodejs.org
2. Restart VS Code
3. Verify in terminal: `node --version`

**Port already in use:**
1. Check running processes: `netstat -an | findstr :3000`
2. Kill process or use different port
3. Restart development servers

**Database errors:**
1. Delete `backend/zk_vault.db`
2. Run: `cd backend && run-migrations.bat`
3. Restart backend server

**Extension not working:**
1. Reload VS Code: `Ctrl+Shift+P` → "Developer: Reload Window"
2. Check extension is enabled
3. Update extension to latest version

### Performance Tips
- **Close unused tabs** to save memory
- **Use workspace folders** for better organization
- **Enable auto-save**: File → Auto Save
- **Use integrated terminal** instead of external

## 🔐 Security Notes for Development

### Environment Variables
- Never commit `.env` files to Git
- Use `.env.example` as template
- Keep JWT secrets secure

### Database Security
- SQLite file is local only
- No network exposure in development
- Regular backups recommended

### HTTPS in Development
- Use `http://localhost` for development
- Production requires HTTPS
- Consider using mkcert for local HTTPS

## 📚 Additional Resources

### Documentation Links
- [Next.js Documentation](https://nextjs.org/docs)
- [FastAPI Documentation](https://fastapi.tiangolo.com/)
- [shadcn/ui Components](https://ui.shadcn.com/)
- [Tailwind CSS](https://tailwindcss.com/docs)

### VS Code Resources
- [VS Code Python Tutorial](https://code.visualstudio.com/docs/python/python-tutorial)
- [VS Code Node.js Tutorial](https://code.visualstudio.com/docs/nodejs/nodejs-tutorial)
- [VS Code Git Integration](https://code.visualstudio.com/docs/editor/versioncontrol)

---

**🎉 You're all set!** Your Zero-Knowledge Password Vault is now ready for development in VS Code. Happy coding!
