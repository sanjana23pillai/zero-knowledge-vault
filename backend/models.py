"""
SQLAlchemy ORM models for Zero-Knowledge Password Vault
Defines database tables and relationships
"""

from sqlalchemy import Column, Integer, String, LargeBinary, DateTime, ForeignKey, Text
from sqlalchemy.dialects.postgresql import JSONB
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
# -------------------------------------------------------------------
# ✅ FIX APPLIED HERE: Using relative import for local module
from database import Base
# -------------------------------------------------------------------
import datetime

class User(Base):
    """
    User model - stores account information and vault metadata
    
    SECURITY NOTE: This table stores NO plaintext secrets
    - auth_password_hash: Server-side login password (bcrypt)
    - kdf_salt: Salt for client-side master key derivation
    - wrapped_data_key: Data key encrypted with master key
    
    The server never sees the master password or unwrapped data key
    """
    __tablename__ = "users"
    
    # Primary key - unique user identifier
    id = Column(Integer, primary_key=True, index=True)
    
    # Email address for login (must be unique)
    email = Column(String(255), unique=True, index=True, nullable=False)
    
    # Server-side authentication password hash (bcrypt/scrypt)
    # This is SEPARATE from the vault master password
    # Used only for server-side login authentication
    auth_password_hash = Column(String(255), nullable=False)
    
    # Argon2id salt for master key derivation (32 bytes, base64 encoded)
    # Client uses this salt + master password to derive master key
    kdf_salt = Column(LargeBinary, nullable=False)
    
    # Argon2id parameters as JSON
    # Example: {"memory": 65536, "iterations": 3, "parallelism": 4}
    # Client uses these parameters for consistent key derivation
    kdf_params = Column(JSONB, nullable=False)
    
    # AES-GCM IV for key wrapping (12 bytes, base64 encoded)
    # Used to encrypt the data key with the master key
    wrap_iv = Column(LargeBinary, nullable=False)
    
    # Data key encrypted with master key (32 bytes encrypted + 16 bytes auth tag)
    # This is the actual key used to encrypt/decrypt vault entries
    # Wrapped (encrypted) using AES-GCM with the master key
    wrapped_data_key = Column(LargeBinary, nullable=False)
    
    # Account timestamps
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    last_login = Column(DateTime(timezone=True), nullable=True)
    
    # Account status (active, suspended, deleted)
    status = Column(String(20), default="active")
    
    # Relationship to vault entries
    # One user can have many vault entries
    vault_entries = relationship("VaultEntry", back_populates="user", cascade="all, delete-orphan")
    
    def __repr__(self):
        return f"<User(id={self.id}, email='{self.email}', status='{self.status}')>"

class VaultEntry(Base):
    """
    Vault entry model - stores encrypted password entries
    
    SECURITY NOTE: All sensitive data is encrypted with AES-GCM
    - iv: Initialization vector (unique per entry)
    - ciphertext: Encrypted entry data (JSON with title, username, password, etc.)
    - auth_tag: Authentication tag for integrity verification
    
    The server never sees plaintext entry data
    """
    __tablename__ = "vault_entries"
    
    # Primary key - unique entry identifier
    id = Column(Integer, primary_key=True, index=True)
    
    # Foreign key to users table
    # Links each entry to its owner
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)
    
    # AES-GCM initialization vector (12 bytes, base64 encoded)
    # Each entry has a unique IV for security
    # Never reuse IVs with the same key
    iv = Column(LargeBinary, nullable=False)
    
    # Encrypted entry data (base64 encoded)
    # Contains JSON with entry details:
    # {"title": "Gmail", "username": "user@example.com", "password": "secret", "notes": "..."}
    ciphertext = Column(LargeBinary, nullable=False)
    
    # AES-GCM authentication tag (16 bytes, base64 encoded)
    # Ensures data integrity and authenticity
    # Prevents tampering with encrypted data
    auth_tag = Column(LargeBinary, nullable=False)
    
    # Optional metadata (can be encrypted or public)
    # Example: {"category": "email", "favorite": true, "last_used": "2024-01-01"}
    meta_data = Column(JSONB, nullable=True)
    
    # Entry timestamps
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now())
    
    # Relationship to user
    # Each entry belongs to one user
    user = relationship("User", back_populates="vault_entries")
    
    def __repr__(self):
        return f"<VaultEntry(id={self.id}, user_id={self.user_id}, created_at='{self.created_at}')>"

# Database indexes are defined in the migration files
# Key indexes:
# - users.email (unique, for login lookups)
# - vault_entries.user_id (for fetching user's entries)
# - vault_entries.created_at (for chronological sorting)