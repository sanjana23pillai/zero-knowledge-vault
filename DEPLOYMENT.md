# Zero-Knowledge Password Vault - Deployment Guide

## Prerequisites

### System Requirements
- **Operating System**: Linux (Ubuntu 20.04+ recommended)
- **Python**: 3.9 or higher
- **Node.js**: 18.0 or higher
- **PostgreSQL**: 13.0 or higher
- **Memory**: Minimum 2GB RAM (4GB+ recommended)
- **Storage**: SSD recommended for database performance

### Security Requirements
- **SSL Certificate**: Valid TLS certificate for HTTPS
- **Firewall**: Properly configured to allow only necessary ports
- **Database Encryption**: PostgreSQL with encryption at rest
- **Backup Strategy**: Automated encrypted backups

## Environment Setup

### 1. Database Setup

#### Using Docker (Recommended for Development)
\`\`\`bash
# Start PostgreSQL with Docker
docker-compose up -d postgres

# Verify connection
docker exec -it zk-vault-postgres psql -U vault_user -d vault_db -c "SELECT version();"
\`\`\`

#### Manual PostgreSQL Installation
\`\`\`bash
# Install PostgreSQL
sudo apt update
sudo apt install postgresql postgresql-contrib

# Create database and user
sudo -u postgres psql << EOF
CREATE DATABASE vault_db;
CREATE USER vault_user WITH ENCRYPTED PASSWORD 'your_secure_password';
GRANT ALL PRIVILEGES ON DATABASE vault_db TO vault_user;
ALTER USER vault_user CREATEDB;
EOF

# Enable SSL (recommended)
sudo nano /etc/postgresql/13/main/postgresql.conf
# Set: ssl = on
sudo systemctl restart postgresql
\`\`\`

### 2. Backend Deployment

#### Environment Configuration
\`\`\`bash
# Create environment file
cp backend/.env.example backend/.env

# Edit configuration
nano backend/.env
\`\`\`

Required environment variables:
\`\`\`env
# Database
DATABASE_URL=postgresql://vault_user:password@localhost:5432/vault_db

# Security
SECRET_KEY=your-256-bit-secret-key-here
JWT_ALGORITHM=HS256
JWT_EXPIRATION_HOURS=24

# CORS (adjust for your frontend domain)
CORS_ORIGINS=["https://yourdomain.com"]

# Optional: Rate limiting
RATE_LIMIT_REQUESTS=100
RATE_LIMIT_WINDOW=3600
\`\`\`

#### Install Dependencies and Run Migrations
\`\`\`bash
cd backend

# Create virtual environment
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Run database migrations
alembic upgrade head

# Start the server
uvicorn main:app --host 0.0.0.0 --port 8000
\`\`\`

#### Production Deployment with Gunicorn
\`\`\`bash
# Install Gunicorn
pip install gunicorn

# Create systemd service
sudo nano /etc/systemd/system/zk-vault-api.service
\`\`\`

Service file content:
\`\`\`ini
[Unit]
Description=ZK Vault API
After=network.target

[Service]
User=www-data
Group=www-data
WorkingDirectory=/path/to/your/backend
Environment=PATH=/path/to/your/backend/venv/bin
ExecStart=/path/to/your/backend/venv/bin/gunicorn main:app -w 4 -k uvicorn.workers.UvicornWorker --bind 0.0.0.0:8000
Restart=always

[Install]
WantedBy=multi-user.target
\`\`\`

\`\`\`bash
# Enable and start service
sudo systemctl enable zk-vault-api
sudo systemctl start zk-vault-api
sudo systemctl status zk-vault-api
\`\`\`

### 3. Frontend Deployment

#### Build Configuration
\`\`\`bash
cd frontend

# Install dependencies
npm install

# Set environment variables
echo "NEXT_PUBLIC_API_URL=https://api.yourdomain.com/api/v1" > .env.local

# Build for production
npm run build
\`\`\`

#### Deploy with Nginx
\`\`\`bash
# Install Nginx
sudo apt install nginx

# Create site configuration
sudo nano /etc/nginx/sites-available/zk-vault
\`\`\`

Nginx configuration:
\`\`\`nginx
server {
    listen 80;
    server_name yourdomain.com www.yourdomain.com;
    return 301 https://$server_name$request_uri;
}

server {
    listen 443 ssl http2;
    server_name yourdomain.com www.yourdomain.com;

    ssl_certificate /path/to/your/certificate.crt;
    ssl_certificate_key /path/to/your/private.key;
    
    # Security headers
    add_header Strict-Transport-Security "max-age=31536000; includeSubDomains" always;
    add_header X-Frame-Options DENY always;
    add_header X-Content-Type-Options nosniff always;
    add_header Referrer-Policy strict-origin-when-cross-origin always;
    add_header Content-Security-Policy "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; connect-src 'self' https://api.yourdomain.com;" always;

    # Frontend
    location / {
        root /path/to/your/frontend/out;
        try_files $uri $uri.html $uri/ =404;
        
        # Cache static assets
        location ~* \.(js|css|png|jpg|jpeg|gif|ico|svg)$ {
            expires 1y;
            add_header Cache-Control "public, immutable";
        }
    }

    # API proxy
    location /api/ {
        proxy_pass http://localhost:8000/api/;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
\`\`\`

\`\`\`bash
# Enable site and restart Nginx
sudo ln -s /etc/nginx/sites-available/zk-vault /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl restart nginx
\`\`\`

## Security Hardening

### 1. SSL/TLS Configuration
\`\`\`bash
# Generate strong DH parameters
sudo openssl dhparam -out /etc/nginx/dhparam.pem 2048

# Add to Nginx configuration
ssl_dhparam /etc/nginx/dhparam.pem;
ssl_protocols TLSv1.2 TLSv1.3;
ssl_ciphers ECDHE-RSA-AES256-GCM-SHA512:DHE-RSA-AES256-GCM-SHA512:ECDHE-RSA-AES256-GCM-SHA384:DHE-RSA-AES256-GCM-SHA384;
ssl_prefer_server_ciphers off;
\`\`\`

### 2. Firewall Configuration
\`\`\`bash
# Configure UFW
sudo ufw default deny incoming
sudo ufw default allow outgoing
sudo ufw allow ssh
sudo ufw allow 80/tcp
sudo ufw allow 443/tcp
sudo ufw enable
\`\`\`

### 3. Database Security
\`\`\`bash
# PostgreSQL security
sudo nano /etc/postgresql/13/main/pg_hba.conf
# Ensure only encrypted connections are allowed

# Set up automated backups
sudo crontab -e
# Add: 0 2 * * * pg_dump -U vault_user vault_db | gzip > /backup/vault_$(date +\%Y\%m\%d).sql.gz
\`\`\`

### 4. Monitoring and Logging
\`\`\`bash
# Install fail2ban
sudo apt install fail2ban

# Configure for Nginx
sudo nano /etc/fail2ban/jail.local
\`\`\`

Fail2ban configuration:
\`\`\`ini
[nginx-http-auth]
enabled = true
port = http,https
logpath = /var/log/nginx/error.log

[nginx-limit-req]
enabled = true
port = http,https
logpath = /var/log/nginx/error.log
maxretry = 10
\`\`\`

## Health Checks and Monitoring

### 1. Application Health Checks
\`\`\`bash
# Backend health check
curl https://api.yourdomain.com/api/v1/health

# Expected response:
# {"status":"healthy","database":true,"timestamp":"2024-01-01T00:00:00Z"}
\`\`\`

### 2. Database Monitoring
\`\`\`sql
-- Check database connections
SELECT count(*) FROM pg_stat_activity WHERE datname = 'vault_db';

-- Check table sizes
SELECT schemaname,tablename,pg_size_pretty(pg_total_relation_size(schemaname||'.'||tablename)) as size 
FROM pg_tables WHERE schemaname = 'public';
\`\`\`

### 3. Log Monitoring
\`\`\`bash
# Monitor application logs
tail -f /var/log/zk-vault/app.log

# Monitor Nginx logs
tail -f /var/log/nginx/access.log
tail -f /var/log/nginx/error.log
\`\`\`

## Backup and Recovery

### 1. Database Backups
\`\`\`bash
#!/bin/bash
# backup-script.sh

BACKUP_DIR="/backup/vault"
DATE=$(date +%Y%m%d_%H%M%S)
DB_NAME="vault_db"
DB_USER="vault_user"

# Create backup directory
mkdir -p $BACKUP_DIR

# Dump database
pg_dump -U $DB_USER -h localhost $DB_NAME | gzip > $BACKUP_DIR/vault_backup_$DATE.sql.gz

# Encrypt backup (optional but recommended)
gpg --cipher-algo AES256 --compress-algo 1 --s2k-mode 3 --s2k-digest-algo SHA512 --s2k-count 65536 --symmetric --output $BACKUP_DIR/vault_backup_$DATE.sql.gz.gpg $BACKUP_DIR/vault_backup_$DATE.sql.gz

# Remove unencrypted backup
rm $BACKUP_DIR/vault_backup_$DATE.sql.gz

# Keep only last 30 days of backups
find $BACKUP_DIR -name "vault_backup_*.sql.gz.gpg" -mtime +30 -delete

echo "Backup completed: vault_backup_$DATE.sql.gz.gpg"
\`\`\`

### 2. Recovery Procedure
\`\`\`bash
# Stop application
sudo systemctl stop zk-vault-api

# Restore database
gunzip -c backup_file.sql.gz | psql -U vault_user -d vault_db

# Or if encrypted:
gpg --decrypt backup_file.sql.gz.gpg | gunzip | psql -U vault_user -d vault_db

# Start application
sudo systemctl start zk-vault-api
\`\`\`

## Performance Optimization

### 1. Database Optimization
\`\`\`sql
-- Create indexes for better performance
CREATE INDEX CONCURRENTLY idx_vault_entries_user_id ON vault_entries(user_id);
CREATE INDEX CONCURRENTLY idx_users_email ON users(email);

-- Analyze tables
ANALYZE vault_entries;
ANALYZE users;
\`\`\`

### 2. Application Caching
\`\`\`python
# Add Redis for session caching (optional)
# pip install redis
# Configure in backend/config.py
\`\`\`

### 3. Frontend Optimization
\`\`\`bash
# Enable Nginx compression
gzip on;
gzip_vary on;
gzip_min_length 1024;
gzip_types text/plain text/css text/xml text/javascript application/javascript application/xml+rss application/json;
\`\`\`

## Troubleshooting

### Common Issues

1. **Database Connection Errors**
   \`\`\`bash
   # Check PostgreSQL status
   sudo systemctl status postgresql
   
   # Check connection
   psql -U vault_user -d vault_db -h localhost
   \`\`\`

2. **SSL Certificate Issues**
   \`\`\`bash
   # Test SSL configuration
   openssl s_client -connect yourdomain.com:443
   
   # Check certificate expiration
   openssl x509 -in certificate.crt -text -noout | grep "Not After"
   \`\`\`

3. **CORS Issues**
   \`\`\`bash
   # Check CORS headers
   curl -H "Origin: https://yourdomain.com" -H "Access-Control-Request-Method: POST" -X OPTIONS https://api.yourdomain.com/api/v1/login
   \`\`\`

### Log Locations
- **Application Logs**: `/var/log/zk-vault/`
- **Nginx Logs**: `/var/log/nginx/`
- **PostgreSQL Logs**: `/var/log/postgresql/`
- **System Logs**: `/var/log/syslog`

---

**Last Updated**: January 2024
**Version**: 1.0
**Maintainer**: DevOps Team
