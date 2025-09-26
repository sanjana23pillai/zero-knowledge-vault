# Zero-Knowledge Password Vault - Windows Edition

A secure, client-side encrypted password manager built specifically for Windows with Next.js and FastAPI. Your passwords are encrypted on your device before being sent to the server - we never see your master password or unencrypted data.

## 🔒 Security Features

- **Zero-Knowledge Architecture**: Server never sees master passwords or plaintext data
- **Client-Side Encryption**: AES-256-GCM encryption happens in your browser
- **Argon2id Key Derivation**: Secure master key derivation (PBKDF2 fallback)
- **Key Wrapping**: Data keys are wrapped with master keys for secure storage
- **Separate Authentication**: Server-side auth with JWT tokens, separate from vault encryption

## 🚀 Quick Start for Windows

### Prerequisites

- **Windows 10/11** (64-bit)
- **Node.js** 18+ and npm 8+ ([Download](https://nodejs.org/))
- **Python** 3.8+ ([Download](https://python.org/))
  - ⚠️ **Important**: Check "Add Python to PATH" during installation
- **Git for Windows** ([Download](https://git-scm.com/download/win))

### Automated Setup (Recommended)

1. **Clone the repository**
   \`\`\`cmd
   git clone <your-repo-url>
   cd zero-knowledge-password-vault
   \`\`\`

2. **Run the setup script**
   \`\`\`cmd
   setup-windows.bat
   \`\`\`
   
   This will automatically:
   - ✅ Check system requirements
   - ✅ Install frontend dependencies
   - ✅ Install backend dependencies
   - ✅ Create environment files
   - ✅ Set up the database
   - ✅ Run initial migrations

3. **Start the development servers**
   \`\`\`cmd
   start-dev.bat
   \`\`\`

4. **Access the application**
   - Frontend: http://localhost:3000
   - Backend API: http://localhost:8000
   - API Documentation: http://localhost:8000/docs

### Manual Setup (If Automated Setup Fails)

1. **Install frontend dependencies**
   \`\`\`cmd
   npm install
   \`\`\`

2. **Install backend dependencies**
   \`\`\`cmd
   cd backend
   python -m pip install -r requirements.txt
   \`\`\`

3. **Set up environment variables**
   \`\`\`cmd
   copy .env.example .env
   cd backend
   copy .env.example .env
   cd ..
   \`\`\`

4. **Run database migrations**
   \`\`\`cmd
   cd backend
   run-migrations.bat
   cd ..
   \`\`\`

5. **Start the servers manually**
   \`\`\`cmd
   REM Terminal 1: Backend
   cd backend
   python -m uvicorn main:app --reload --host 0.0.0.0 --port 8000

   REM Terminal 2: Frontend (new Command Prompt window)
   npm run dev
   \`\`\`

## 🛠️ Windows-Specific Scripts

| Script | Purpose | Usage |
|--------|---------|-------|
| `setup-windows.bat` | Complete setup and installation | Double-click or `setup-windows.bat` |
| `start-dev.bat` | Start development servers | Double-click or `start-dev.bat` |
| `build-windows.bat` | Build for production | `build-windows.bat` |
| `backend/run-migrations.bat` | Database migrations | `cd backend && run-migrations.bat` |

## 🏗️ Project Structure

\`\`\`
zero-knowledge-password-vault/
├── app/                          # Next.js app directory
│   ├── globals.css              # Global styles
│   ├── layout.tsx               # Root layout
│   └── page.tsx                 # Home page
├── components/                   # React components
│   ├── auth/                    # Authentication components
│   ├── vault/                   # Vault management components
│   └── ui/                      # Reusable UI components
├── hooks/                       # React hooks
│   └── use-auth.tsx            # Authentication hook
├── lib/                         # Utility libraries
│   ├── api-client.ts           # API client
│   ├── vault-crypto.ts         # Client-side cryptography
│   └── utils.ts                # General utilities
├── backend/                     # FastAPI backend
│   ├── main.py                 # FastAPI application
│   ├── models.py               # Database models
│   ├── routes.py               # API routes
│   ├── auth.py                 # Authentication logic
│   ├── database.py             # Database configuration
│   ├── schemas.py              # Pydantic schemas
│   ├── requirements.txt        # Python dependencies
│   ├── run-migrations.bat      # Windows migration script
│   └── alembic/                # Database migrations
├── setup-windows.bat           # Windows setup script
├── start-dev.bat               # Windows development script
├── build-windows.bat           # Windows build script
└── README.md                   # This file
\`\`\`

## 🔐 How It Works

### Registration Process
1. User creates account with email and account password
2. User sets a master password (never sent to server)
3. Client derives master key from master password using Argon2id
4. Client generates random data key for encrypting vault entries
5. Client wraps data key with master key
6. Only wrapped data key and metadata sent to server

### Login Process
1. User authenticates with email and account password (server-side)
2. Server returns JWT token for API access
3. User enters master password to unlock vault (client-side)
4. Client derives master key and unwraps data key
5. Client decrypts all vault entries locally

### Adding Passwords
1. User enters password details in form
2. Client encrypts data with data key using AES-256-GCM
3. Only encrypted data sent to server
4. Server stores encrypted blob without access to plaintext

## 🛠️ Development on Windows

### Frontend Development
- Built with **Next.js 14** and **React 19**
- **TypeScript** for type safety
- **Tailwind CSS** with **shadcn/ui** components
- **Radix UI** primitives for accessibility

### Backend Development
- Built with **FastAPI** and **Python**
- **SQLAlchemy** with **AsyncPG** for database
- **Alembic** for database migrations
- **JWT** authentication with **bcrypt** password hashing

### Database Schema
- **users**: Account information and authentication
- **vault_metadata**: Encrypted key wrapping parameters
- **vault_entries**: Encrypted password entries

## 🔧 Configuration

### Environment Variables

**Frontend (.env)**
\`\`\`env
NEXT_PUBLIC_API_URL=http://localhost:8000/api/v1
\`\`\`

**Backend (backend/.env)**
\`\`\`env
DATABASE_URL=sqlite:///./zk_vault.db
JWT_SECRET_KEY=your-super-secret-jwt-key-change-this-in-production
ENVIRONMENT=development
CORS_ORIGINS=["http://localhost:3000"]
\`\`\`

### Windows-Specific Configuration

- Uses SQLite by default (no PostgreSQL setup required)
- All paths use Windows backslash format
- Batch scripts handle Windows Command Prompt specifics
- Environment variables set using Windows syntax

## 🚀 Deployment on Windows

### IIS Deployment
1. Install IIS with CGI support
2. Install Python and Node.js on server
3. Configure IIS to serve Next.js static files
4. Use Python CGI for backend API

### Windows Server Deployment
1. Set up Windows Server 2019/2022
2. Install Node.js and Python
3. Use PM2 or Windows Service for process management
4. Configure Windows Firewall for ports 3000/8000

## ⚠️ Security Considerations

### For Users
- **Master Password Recovery**: If you forget your master password, your data cannot be recovered. This is by design.
- **Secure Storage**: Write down your master password and store it securely
- **Strong Passwords**: Use a strong, unique master password
- **Windows Security**: Keep Windows updated and use Windows Defender

### For Developers
- **JWT Secrets**: Use cryptographically secure JWT secrets in production
- **HTTPS Only**: Always use HTTPS in production
- **Database Security**: Use strong database passwords and restrict access
- **CORS**: Configure CORS origins to only allow your frontend domains
- **Windows Firewall**: Configure firewall rules appropriately

## 🐛 Troubleshooting

### Common Windows Issues

**Python not found**
- Reinstall Python and check "Add Python to PATH"
- Restart Command Prompt after installation

**Node.js not found**
- Download from nodejs.org and install
- Restart Command Prompt after installation

**Permission errors**
- Run Command Prompt as Administrator
- Check Windows Defender isn't blocking files

**Port already in use**
- Check if other applications are using ports 3000/8000
- Use `netstat -an | findstr :3000` to check port usage

**Database errors**
- Delete `backend/zk_vault.db` and run migrations again
- Check file permissions in backend directory

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- [Next.js](https://nextjs.org/) - React framework
- [FastAPI](https://fastapi.tiangolo.com/) - Python web framework
- [shadcn/ui](https://ui.shadcn.com/) - UI components
- [Radix UI](https://www.radix-ui.com/) - Accessible primitives
- [Web Crypto API](https://developer.mozilla.org/en-US/docs/Web/API/Web_Crypto_API) - Browser cryptography

---

**⚠️ Important Security Notice**: This is a demonstration project optimized for Windows development. For production use, consider additional security measures such as:
- Hardware security modules (HSMs)
- Multi-factor authentication
- Security audits
- Penetration testing
- Compliance certifications (SOC 2, ISO 27001)
- Professional Windows Server hosting
