#!/bin/bash

# Zero-Knowledge Password Vault - Database Migration Script
# This script initializes Alembic and runs database migrations

set -e  # Exit on any error

echo "🔧 Setting up database migrations for Zero-Knowledge Password Vault"

# Check if alembic directory exists
if [ ! -d "alembic" ]; then
    echo "📁 Initializing Alembic..."
    alembic init alembic
    echo "✅ Alembic initialized"
else
    echo "📁 Alembic directory already exists"
fi

# Check if we need to create initial migration
if [ ! -f "alembic/versions/001_initial_migration.py" ]; then
    echo "📝 Creating initial migration..."
    alembic revision --autogenerate -m "Initial migration: Create users and vault_entries tables"
    echo "✅ Initial migration created"
else
    echo "📝 Initial migration already exists"
fi

# Run migrations
echo "🚀 Running database migrations..."
alembic upgrade head
echo "✅ Database migrations completed"

# Show current migration status
echo "📊 Current migration status:"
alembic current
alembic history --verbose

echo "🎉 Database setup complete!"
