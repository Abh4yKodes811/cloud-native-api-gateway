"""
Main application module for the Cloud-Native API Gateway.

This module initializes the FastAPI application and registers routers.
"""

import logging
import redis
import time
from contextlib import asynccontextmanager
from fastapi import FastAPI, Request, status
from fastapi.responses import JSONResponse
from fastapi.exceptions import RequestValidationError
from starlette.exceptions import HTTPException as StarletteHTTPException
from fastapi.middleware.cors import CORSMiddleware

from app.routes.resource import router as resource_router
from app.routes.health import router as health_router
from app.routes.auth import router as auth_router
from app.routes.metrics import router as metrics_router
from app.routes.logs import router as logs_router
from app.redis_client import get_redis_client
from app.middleware import RateLimitMiddleware, RequestLoggingMiddleware

logger = logging.getLogger("gateway")

# Store startup time for uptime tracking
START_TIME = time.time()

@asynccontextmanager
async def lifespan(app: FastAPI):
    """
    Lifespan context manager for the application.
    Handles startup and shutdown events.
    """
    redis_client = get_redis_client()
    try:
        redis_client.ping()
        print("Connected to Redis successfully.")
    except (redis.exceptions.ConnectionError, redis.exceptions.TimeoutError):
        print("Warning: Redis is not available.")
    except Exception:
        print("Warning: Redis is not available.")
        
    yield
    redis_client.close()

app = FastAPI(
    title="Cloud-Native API Gateway",
    version="1.0.0",
    description="API Gateway built with FastAPI.",
    lifespan=lifespan,
)

# Exception Handlers
@app.exception_handler(Exception)
async def global_exception_handler(request: Request, exc: Exception):
    request_id = getattr(request.state, "request_id", "unknown")
    logger.error(f"RequestID={request_id} | Unhandled Exception: {exc}")
    return JSONResponse(
        status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
        content={
            "error": "Internal Server Error",
            "message": "An unexpected error occurred.",
            "request_id": request_id
        }
    )

@app.exception_handler(RequestValidationError)
async def validation_exception_handler(request: Request, exc: RequestValidationError):
    request_id = getattr(request.state, "request_id", "unknown")
    return JSONResponse(
        status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
        content={
            "error": "Unprocessable Entity",
            "message": "The request payload is invalid.",
            "details": exc.errors(),
            "request_id": request_id
        }
    )

@app.exception_handler(StarletteHTTPException)
async def http_exception_handler(request: Request, exc: StarletteHTTPException):
    request_id = getattr(request.state, "request_id", "unknown")
    return JSONResponse(
        status_code=exc.status_code,
        content={
            "error": "HTTP Error",
            "message": exc.detail,
            "request_id": request_id
        }
    )

# CORS Middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
    expose_headers=[
        "X-RateLimit-Limit", 
        "X-RateLimit-Remaining", 
        "X-RateLimit-Reset", 
        "Retry-After", 
        "X-Request-ID"
    ]
)

# Custom Middlewares (order matters: RequestLoggingMiddleware first so it wraps everything)
app.add_middleware(RateLimitMiddleware)
app.add_middleware(RequestLoggingMiddleware)

# Register routers
app.include_router(health_router)
app.include_router(resource_router)
app.include_router(auth_router)
app.include_router(metrics_router)
app.include_router(logs_router)
