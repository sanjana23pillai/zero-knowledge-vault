-- Zero-Knowledge Password Vault Database Schema
-- This script initializes the database with proper tables and security

-- Create the main database (already created by Docker, but included for manual setup)
-- CREATE DATABASE zk_vault;

-- Connect to the database
\c zk_vault;

-- Create users table
-- Stores user account information and vault metadata (NO PLAINTEXT SECRETS)
CREATE TABLE users (
    -- Primary key - auto-incrementing user ID
    id SERIAL PRIMARY KEY,
    
    -- User's email address - used for login identification
    email VARCHAR(255) UNIQUE NOT NULL,
    
    -- Server-side authentication password hash (bcrypt/scrypt)
    -- This is SEPARATE from the vault master password
    -- Server never sees the vault master password
    auth_password_hash VARCHAR(255) NOT NULL,
    
    -- Argon2id salt for deriving master key from master password (base64)
    -- This salt is used client-side to derive the master encryption key
    kdf_salt BYTEA NOT NULL,
    
    -- Argon2id parameters as JSON (memory, iterations, parallelism)
    -- Example: {"memory": 65536, "iterations": 3, "parallelism": 4}
    kdf_params JSONB NOT NULL,
    
    -- AES-GCM IV used for wrapping the data key (base64)
    -- Each user has a unique IV for key wrapping
    wrap_iv BYTEA NOT NULL,
    
    -- Data key encrypted with master key using AES-GCM (base64)
    -- The actual encryption key for vault entries, wrapped by master key
    wrapped_data_key BYTEA NOT NULL,
    
    -- Account creation timestamp
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    
    -- Last login timestamp for security monitoring
    last_login TIMESTAMP WITH TIME ZONE,
    
    -- Account status (active, suspended, etc.)
    status VARCHAR(20) DEFAULT 'active'
);

-- Create vault_entries table
-- Stores encrypted password entries (NO PLAINTEXT DATA)
CREATE TABLE vault_entries (
    -- Primary key - auto-incrementing entry ID
    id SERIAL PRIMARY KEY,
    
    -- Foreign key to users table
    -- Links each entry to its owner
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    
    -- AES-GCM initialization vector for this entry (base64)
    -- Each entry has a unique IV for security
    iv BYTEA NOT NULL,
    
    -- Encrypted entry data using AES-GCM (base64)
    -- Contains JSON with title, username, password, notes, etc.
    ciphertext BYTEA NOT NULL,
    
    -- AES-GCM authentication tag (base64)
    -- Ensures data integrity and authenticity
    auth_tag BYTEA NOT NULL,
    
    -- Optional metadata (encrypted or public)
    -- Can store entry type, category, etc.
    metadata JSONB,
    
    -- Entry creation timestamp
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    
    -- Last modification timestamp
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Create indexes for performance
-- Index on user_id for fast vault entry lookups
CREATE INDEX idx_vault_entries_user_id ON vault_entries(user_id);

-- Index on email for fast user lookups during login
CREATE INDEX idx_users_email ON users(email);

-- Index on created_at for chronological sorting
CREATE INDEX idx_vault_entries_created_at ON vault_entries(created_at);

-- Create updated_at trigger function
-- Automatically updates the updated_at timestamp when entries are modified
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Apply the trigger to vault_entries table
CREATE TRIGGER update_vault_entries_updated_at 
    BEFORE UPDATE ON vault_entries 
    FOR EACH ROW 
    EXECUTE FUNCTION update_updated_at_column();

-- Grant permissions to vault_user
-- Ensure the application user has necessary permissions
GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA public TO vault_user;
GRANT ALL PRIVILEGES ON ALL SEQUENCES IN SCHEMA public TO vault_user;

-- Display table information
\dt
