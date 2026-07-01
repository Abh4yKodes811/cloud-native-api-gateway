"""
Authentication routes for generating JWTs.
"""

import jwt
from datetime import datetime, timedelta
from typing import Dict, Any
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from app.config import config

router = APIRouter(prefix="/api/v1/auth", tags=["auth"])

class LoginRequest(BaseModel):
    username: str
    password: str

@router.post("/login", response_model=Dict[str, Any])
async def login(credentials: LoginRequest) -> Dict[str, Any]:
    """
    Generate a JWT token for valid demo credentials.
    """
    if credentials.username != config.DEMO_USERNAME or credentials.password != config.DEMO_PASSWORD:
        raise HTTPException(status_code=401, detail="Invalid username or password")

    now = datetime.utcnow()
    expires = now + timedelta(minutes=config.JWT_EXPIRE_MINUTES)
    
    payload = {
        "sub": credentials.username,
        "iat": now,
        "exp": expires
    }
    
    token = jwt.encode(payload, config.JWT_SECRET, algorithm=config.JWT_ALGORITHM)
    
    return {
        "access_token": token,
        "token_type": "bearer",
        "expires_in": config.JWT_EXPIRE_MINUTES * 60
    }
