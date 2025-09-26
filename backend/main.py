"""
FastAPI main application for Zero-Knowledge Password Vault
Configures the web server and includes all routes
"""

import os
from contextlib import asynccontextmanager
from fastapi import FastAPI, HTTPException, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
import uvicorn

# -----------------------------------------------------------------
# 1. LOCAL IMPORTS
# -----------------------------------------------------------------
# Ensure these files are in the same directory (backend)
from database import init_database, close_database, check_database_health
from routes import router
from schemas import ErrorResponse 

# -----------------------------------------------------------------
# 2. CONFIGURATION
# -----------------------------------------------------------------
ENVIRONMENT = os.getenv("ENVIRONMENT", "development")
# Get CORS origins from environment or use defaults
CORS_ORIGINS = os.getenv("CORS_ORIGINS", "http://localhost:3000,http://localhost:3002,http://127.0.0.1:3000").split(",")

# -----------------------------------------------------------------
# 3. LIFESPAN HANDLER
# -----------------------------------------------------------------
@asynccontextmanager
async def lifespan(app: FastAPI):
    """
    Application lifespan manager (startup and shutdown events)
    """
    print("🚀 Starting Zero-Knowledge Password Vault API...")
    
    # Initialize database
    try:
        await init_database()
        print("✅ Database initialized successfully")
    except Exception as e:
        print(f"❌ Database initialization failed: {e}")
        # This re-raises the error, stopping Uvicorn
        raise
    
    # Check database health
    if await check_database_health():
        print("✅ Database health check passed")
    else:
        print("⚠️  Database health check failed")
    
    print("🎯 API is ready to accept requests")
    
    yield  # Application is running
    
    # Shutdown
    print("🛑 Shutting down Zero-Knowledge Password Vault API...")
    await close_database()
    print("✅ Database connections closed")

# -----------------------------------------------------------------
# 4. FASTAPI APPLICATION DEFINITION (The crucial 'app' attribute)
# -----------------------------------------------------------------
app = FastAPI(
    title="Zero-Knowledge Password Vault API",
    description="A secure, zero-knowledge password vault API.",
    version="1.0.0",
    lifespan=lifespan,
    # Configure docs based on environment
    docs_url="/docs" if ENVIRONMENT == "development" else None,
    redoc_url="/redoc" if ENVIRONMENT == "development" else None,
)

# -----------------------------------------------------------------
# 5. MIDDLEWARE
# -----------------------------------------------------------------
app.add_middleware(
    CORSMiddleware,
    allow_origins=CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allow_headers=["*"],
)

# -----------------------------------------------------------------
# 6. ROUTER INCLUSION (Fixes the 404 Not Found error)
# -----------------------------------------------------------------
app.include_router(router, prefix="/api/v1", tags=["vault"])

# -----------------------------------------------------------------
# 7. EXCEPTION HANDLERS
# -----------------------------------------------------------------
@app.exception_handler(HTTPException)
async def http_exception_handler(request: Request, exc: HTTPException):
    """Handle HTTPException (4xx, 5xx) errors with consistent ErrorResponse format"""
    return JSONResponse(
        status_code=exc.status_code,
        content=ErrorResponse(
            error=exc.detail,
            code=str(exc.status_code)
        ).model_dump()
    )

@app.exception_handler(Exception)
async def global_exception_handler(request, exc):
    """Global exception handler for unhandled errors"""
    print(f"Unhandled exception: {exc}")
    
    detail = "Internal server error" if ENVIRONMENT == "production" else str(exc)
    return JSONResponse(
        status_code=500,
        content={"error": detail, "code": "500"}
    )

# -----------------------------------------------------------------
# 8. ROOT ENDPOINT
# -----------------------------------------------------------------
@app.get("/", tags=["root"])
async def root():
    """Root endpoint with API information"""
    return {
        "message": "Zero-Knowledge Password Vault API",
        "version": "1.0.0",
        "status": "operational",
        "docs": "/docs" if ENVIRONMENT == "development" else "disabled",
        "security": "zero-knowledge architecture"
    }

# -----------------------------------------------------------------
# 9. DEVELOPMENT SERVER RUNNER (For direct script execution)
# -----------------------------------------------------------------
if __name__ == "__main__":
    uvicorn.run(
        "main:app",
        host="0.0.0.0",
        port=8000,
        # Get reload status from environment for safety
        reload=ENVIRONMENT == "development", 
        log_level="info"
    )