"""
Database configuration for Zero-Knowledge Password Vault
Handles async SQLAlchemy setup and session management
"""

import os
from sqlalchemy import text 
from sqlalchemy.ext.asyncio import create_async_engine, AsyncSession, async_sessionmaker
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.pool import NullPool
from typing import AsyncGenerator

# Base class for all ORM models
Base = declarative_base()

# Database URL from environment variable
# Default to SQLite for development, PostgreSQL for production
DATABASE_URL = os.getenv(
    "DATABASE_URL", 
    "sqlite+aiosqlite:///./vault.db"
)

# Create async engine with connection pooling
engine = create_async_engine(
    DATABASE_URL,
    # Use NullPool for SQLite to avoid connection issues
    poolclass=NullPool if "sqlite" in DATABASE_URL else None,
    # Echo SQL queries in development (set to False in production)
    echo=True if os.getenv("ENVIRONMENT") == "development" else False,
    # Connection arguments for better performance
    connect_args={
        "check_same_thread": False  # Required for SQLite
    } if "sqlite" in DATABASE_URL else {
        "server_settings": {
            "application_name": "zk_vault_backend",
        }
    }
)

# Create async session factory
# This creates database sessions for each request
AsyncSessionLocal = async_sessionmaker(
    engine,
    class_=AsyncSession,
    expire_on_commit=False,     # Keep objects accessible after commit
    autoflush=True,             # Automatically flush changes
    autocommit=False            # Manual transaction control
)

async def get_database_session() -> AsyncGenerator[AsyncSession, None]:
    """
    Dependency function to get database session for FastAPI routes
    
    This function:
    1. Creates a new database session
    2. Yields it to the route handler
    3. Automatically closes the session when done
    4. Handles any exceptions by rolling back transactions
    
    Usage in FastAPI routes:
    @app.get("/example")
    async def example_route(db: AsyncSession = Depends(get_database_session)):
        # Use db session here
        pass
    """
    async with AsyncSessionLocal() as session:
        try:
            # Yield the session to the route handler
            yield session
        except Exception as e:
            # Roll back any failed transactions
            await session.rollback()
            raise e
        finally:
            # Ensure session is properly closed
            await session.close()

async def init_database():
    """
    Initialize database tables
    
    This function creates all tables defined in models.py
    Only run this once during application startup
    """
    async with engine.begin() as conn:
        # Import models to ensure they're registered with Base
        # ✅ FIX APPLIED: Changed 'from backend import models' to simple 'import models'
        import models 
        
        # Create all tables
        await conn.run_sync(Base.metadata.create_all)
        
    print("Database tables created successfully")

async def close_database():
    """
    Close database connections
    
    Call this during application shutdown to clean up connections
    """
    await engine.dispose()
    print("Database connections closed")

# Health check function
async def check_database_health() -> bool:
    """
    Check if database is accessible
    
    Returns:
        bool: True if database is healthy, False otherwise
    """
    try:
        async with AsyncSessionLocal() as session:
            # Simple query to test connection
            result = await session.execute(text("SELECT 1"))
            return result.scalar() == 1
    except Exception as e:
        print(f"Database health check failed: {e}")
        return False