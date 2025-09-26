# Zero-Knowledge Password Vault Setup Instructions

## System Overview

This Zero-Knowledge Password Vault ensures that the server never sees your master password or unencrypted vault data. Here's how it works:

1. **Client-side encryption**: Your master password derives an encryption key using Argon2id
2. **Key wrapping**: A random data key encrypts your vault entries, and this data key is wrapped (encrypted) with your master key
3. **Server storage**: The server only stores encrypted blobs, salts, and cryptographic parameters
4. **Zero knowledge**: Even if the server is compromised, your data remains encrypted and unreadable

## Quick Start with Docker

### 1. Start the database
\`\`\`bash
# Start PostgreSQL and Adminer
docker-compose up -d

# Check if services are running
docker-compose ps

# View logs if needed
docker-compose logs postgres
\`\`\`

### 2. Access Adminer (Database Admin)
- Open http://localhost:8080
- Server: postgres
- Username: vault_user
- Password: vault_password_dev
- Database: zk_vault

### 3. Verify database setup
The database should automatically initialize with the required tables:
- `users` - User accounts and vault metadata
- `vault_entries` - Encrypted password entries

## Manual PostgreSQL Installation (Ubuntu)

If you prefer to install PostgreSQL manually:

### 1. Install PostgreSQL
\`\`\`bash
# Update package list
sudo apt update

# Install PostgreSQL and contrib packages
sudo apt install postgresql postgresql-contrib

# Start PostgreSQL service
sudo systemctl start postgresql
sudo systemctl enable postgresql
\`\`\`

### 2. Create database and user
\`\`\`bash
# Switch to postgres user
sudo -u postgres psql

# In PostgreSQL prompt, run these commands:
\`\`\`

\`\`\`sql
-- Create the database
CREATE DATABASE zk_vault;

-- Create a user for the application
CREATE USER vault_user WITH PASSWORD 'vault_password_dev';

-- Grant privileges
GRANT ALL PRIVILEGES ON DATABASE zk_vault TO vault_user;

-- Connect to the new database
\c zk_vault;

-- Grant schema privileges
GRANT ALL ON SCHEMA public TO vault_user;
GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA public TO vault_user;
GRANT ALL PRIVILEGES ON ALL SEQUENCES IN SCHEMA public TO vault_user;

-- Exit PostgreSQL
\q
\`\`\`

### 3. Run the schema script
\`\`\`bash
# Run the initialization script
psql -U vault_user -d zk_vault -f init-db.sql
\`\`\`

## Environment Configuration

Create a `.env` file for your FastAPI backend:

\`\`\`env
# Database connection
DATABASE_URL=postgresql://vault_user:vault_password_dev@localhost:5432/zk_vault

# JWT secret for session management (generate a secure random string)
JWT_SECRET_KEY=your-super-secret-jwt-key-change-this-in-production

# CORS origins (adjust for your frontend URL)
CORS_ORIGINS=["http://localhost:3000", "http://localhost:3001"]

# Environment
ENVIRONMENT=development
\`\`\`

## Security Notes

### Development vs Production Parameters

**Argon2id Parameters:**
- Development: `{memory: 65536, iterations: 3, parallelism: 4}` (~100ms)
- Production: `{memory: 131072, iterations: 4, parallelism: 4}` (~200-500ms)

**Key Sizes:**
- Master key: 256 bits (32 bytes)
- Data key: 256 bits (32 bytes)
- AES-GCM IV: 96 bits (12 bytes)
- Salt: 256 bits (32 bytes)

### What the Server Can/Cannot Access

**Server CAN see:**
- User email addresses
- Encrypted vault entries (ciphertext)
- Cryptographic metadata (salts, IVs, parameters)
- Access patterns and timing

**Server CANNOT see:**
- Master passwords
- Plaintext vault entries
- Unencrypted data keys
- Any decrypted user data

### Recovery Considerations

**If user forgets master password:**
- Data is permanently lost (this is by design)
- No recovery mechanism exists
- Consider implementing secure backup codes or split-key recovery for enterprise use

**Recommended recovery approaches:**
1. Export encrypted vault periodically
2. Use multiple devices with synced vaults
3. Implement secure backup phrases (advanced)
