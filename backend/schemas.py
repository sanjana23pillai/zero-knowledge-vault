"""
Pydantic schemas for request/response validation
Defines the API contract for the Zero-Knowledge Password Vault
"""

from pydantic import BaseModel, EmailStr, Field, validator
from typing import Optional, Dict, Any, List
from datetime import datetime
import base64
import json

# Base schemas for common fields
class TimestampMixin(BaseModel):
    """Common timestamp fields"""
    created_at: datetime
    updated_at: Optional[datetime] = None

# User registration and authentication schemas
class UserRegister(BaseModel):
    """
    User registration request
    
    Contains both server-side auth data and client-side vault metadata
    The server stores this data but never sees the master password
    """
    # Server-side authentication
    email: EmailStr = Field(..., description="User's email address")
    auth_password: str = Field(..., min_length=8, description="Server-side login password")
    
    # Client-side vault cryptography metadata (all base64 encoded)
    kdf_salt: str = Field(..., description="Argon2id salt for master key derivation (base64)")
    kdf_params: Dict[str, int] = Field(..., description="Argon2id parameters (memory, iterations, parallelism)")
    wrap_iv: str = Field(..., description="AES-GCM IV for key wrapping (base64)")
    wrapped_data_key: str = Field(..., description="Data key encrypted with master key (base64)")
    
    @validator('kdf_salt', 'wrap_iv', 'wrapped_data_key')
    def validate_base64(cls, v):
        """Ensure base64 fields are valid"""
        try:
            base64.b64decode(v)
            return v
        except Exception:
            raise ValueError("Invalid base64 encoding")
    
    @validator('kdf_params')
    def validate_kdf_params(cls, v):
        """Validate Argon2id parameters"""
        required_keys = {'memory', 'iterations', 'parallelism'}
        if not all(key in v for key in required_keys):
            raise ValueError(f"KDF params must contain: {required_keys}")
        
        # Validate reasonable ranges
        if not (1024 <= v['memory'] <= 1048576):  # 1KB to 1GB
            raise ValueError("Memory parameter out of range")
        if not (1 <= v['iterations'] <= 100):
            raise ValueError("Iterations parameter out of range")
        if not (1 <= v['parallelism'] <= 16):
            raise ValueError("Parallelism parameter out of range")
        
        return v

class UserLogin(BaseModel):
    """User login request"""
    email: EmailStr
    auth_password: str

class UserResponse(BaseModel):
    """User information response (no sensitive data)"""
    id: int
    email: str
    created_at: datetime
    last_login: Optional[datetime]
    status: str
    
    class Config:
        from_attributes = True

# Vault operation schemas
class VaultMetadata(BaseModel):
    """
    Vault metadata response
    
    Contains all cryptographic parameters needed for client-side decryption
    Server can safely return this data as it's useless without the master password
    """
    kdf_salt: str = Field(..., description="Argon2id salt (base64)")
    kdf_params: Dict[str, int] = Field(..., description="Argon2id parameters")
    wrap_iv: str = Field(..., description="Key wrapping IV (base64)")
    wrapped_data_key: str = Field(..., description="Wrapped data key (base64)")

class VaultEntryCreate(BaseModel):
    """
    Create new vault entry request
    
    All sensitive data is encrypted client-side before sending
    """
    iv: str = Field(..., description="AES-GCM IV (base64)")
    ciphertext: str = Field(..., description="Encrypted entry data (base64)")
    auth_tag: str = Field(..., description="AES-GCM authentication tag (base64)")
    metadata: Optional[Dict[str, Any]] = Field(None, description="Optional public metadata")
    
    @validator('iv', 'ciphertext', 'auth_tag')
    def validate_base64(cls, v):
        """Ensure base64 fields are valid"""
        try:
            base64.b64decode(v)
            return v
        except Exception:
            raise ValueError("Invalid base64 encoding")

class VaultEntryResponse(BaseModel):
    """Vault entry response"""
    id: int
    iv: str
    ciphertext: str
    auth_tag: str
    metadata: Optional[Dict[str, Any]]
    created_at: datetime
    updated_at: datetime
    
    class Config:
        from_attributes = True

class VaultResponse(BaseModel):
    """Complete vault response"""
    metadata: VaultMetadata
    entries: List[VaultEntryResponse]

class VaultRewrap(BaseModel):
    """
    Master password change request
    
    Client generates new salt, derives new master key, and rewraps the data key
    """
    new_kdf_salt: str = Field(..., description="New Argon2id salt (base64)")
    new_kdf_params: Dict[str, int] = Field(..., description="New Argon2id parameters")
    new_wrap_iv: str = Field(..., description="New key wrapping IV (base64)")
    new_wrapped_data_key: str = Field(..., description="Data key wrapped with new master key (base64)")
    
    @validator('new_kdf_salt', 'new_wrap_iv', 'new_wrapped_data_key')
    def validate_base64(cls, v):
        """Ensure base64 fields are valid"""
        try:
            base64.b64decode(v)
            return v
        except Exception:
            raise ValueError("Invalid base64 encoding")

# Authentication response schemas
class Token(BaseModel):
    """JWT token response"""
    access_token: str
    token_type: str = "bearer"
    expires_in: int = 3600  # 1 hour

class TokenData(BaseModel):
    """JWT token payload"""
    user_id: Optional[int] = None
    email: Optional[str] = None

# Error response schemas
class ErrorResponse(BaseModel):
    """Standard error response"""
    error: str
    detail: Optional[str] = None
    code: Optional[str] = None

# Health check schema
class HealthResponse(BaseModel):
    """Health check response"""
    status: str
    database: bool
    timestamp: datetime
