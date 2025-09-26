"""
FastAPI routes for Zero-Knowledge Password Vault
Implements all API endpoints for vault operations
"""

import base64
from datetime import datetime, timedelta
from typing import List
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, update
from sqlalchemy.orm import selectinload

# -----------------------------------------------------------------
# LOCAL IMPORTS
# -----------------------------------------------------------------
from database import get_database_session, check_database_health
import models 
from schemas import (
    UserRegister, UserLogin, UserResponse, Token,
    VaultMetadata, VaultEntryCreate, VaultEntryResponse, VaultResponse,
    VaultRewrap, ErrorResponse, HealthResponse
)
from auth import ( 
    hash_password, verify_password, create_access_token, 
    authenticate_user, get_current_user
)
# -----------------------------------------------------------------

# Create router instance
router = APIRouter()

# =================================================================
#                         AUTH ENDPOINTS
# =================================================================

@router.post("/register", response_model=UserResponse, summary="Register a new user account")
async def register_user(
    user_data: UserRegister, 
    db: AsyncSession = Depends(get_database_session)
):
    """
    Registers a new user. The client submits encryption parameters and a
    server-side authentication password (auth_password).
    """
    # 1. Check if user already exists
    result = await db.execute(select(models.User).where(models.User.email == user_data.email))
    if result.scalar_one_or_none():
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail=f"User with email '{user_data.email}' already exists."
        )

    # 2. Hash the server-side auth password
    hashed_password = hash_password(user_data.auth_password)

    # 3. Create the new user model instance
    try:
        new_user = models.User(
            email=user_data.email,
            auth_password_hash=hashed_password,
            kdf_salt=base64.b64decode(user_data.kdf_salt),
            kdf_params=user_data.kdf_params,
            wrap_iv=base64.b64decode(user_data.wrap_iv),
            wrapped_data_key=base64.b64decode(user_data.wrapped_data_key),
        )
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Invalid base64 encoding in request data: {e}"
        )

    # 4. Add to session and commit
    db.add(new_user)
    await db.commit()
    await db.refresh(new_user)
    
    # 5. Return the created user
    return UserResponse(
        id=new_user.id,
        email=new_user.email,
        created_at=new_user.created_at,
        last_login=new_user.last_login,
        status=new_user.status
    )


@router.post("/login", response_model=Token, summary="Authenticate user and get JWT token")
async def login_for_access_token(
    form_data: UserLogin, 
    db: AsyncSession = Depends(get_database_session)
):
    """Authenticates the user using the server-side password and issues a JWT token."""
    user = await authenticate_user(form_data.email, form_data.auth_password, db)
    
    if not user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect username or password",
            headers={"WWW-Authenticate": "Bearer"},
        )
    
    access_token_expires = timedelta(minutes=60)
    access_token = create_access_token(
        data={"user_id": user.id, "email": user.email}, expires_delta=access_token_expires
    )
    
    user.last_login = datetime.utcnow()
    await db.commit()
    
    return {"access_token": access_token, "token_type": "bearer"}


# =================================================================
#                         VAULT ENDPOINTS (Rest of the code is omitted for brevity)
# =================================================================

# ... (Include all other vault/health endpoints you need here) ...
# In backend/routes.py

@router.get("/me", response_model=UserResponse, summary="Get current authenticated user")
async def read_users_me(
    current_user: models.User = Depends(get_current_user)
):
    """
    Retrieves the currently authenticated user's details.
    """
    return UserResponse(
        id=current_user.id,
        email=current_user.email,
        created_at=current_user.created_at,
        last_login=current_user.last_login,
        status=current_user.status
    )
@router.get("/health", response_model=HealthResponse, tags=["health"], summary="API and Database Health Check")
async def health_check():
    """Checks the operational status of the API and the database connection."""
    db_healthy = await check_database_health()
    
    return HealthResponse(
        api_status="operational",
        database_status="healthy" if db_healthy else "unhealthy",
        timestamp=datetime.utcnow()
    )