"""
Authentication module for the Cloud-Native API Gateway.

This module provides helpers for validating and extracting JWT tokens.
"""

import jwt
from typing import Optional
from fastapi import Request
import logging

from app.config import config

logger = logging.getLogger(__name__)

def extract_jwt_sub(request: Request) -> Optional[str]:
    """
    Extract the 'sub' claim from a Bearer JWT token in the Authorization header.
    
    If the token is missing, invalid, or expired, returns None.
    
    Args:
        request: The incoming FastAPI request.
        
    Returns:
        The 'sub' claim as a string, or None if extraction fails.
    """
    auth_header = request.headers.get("Authorization")
    if not auth_header or not auth_header.startswith("Bearer "):
        return None
        
    token = auth_header.split(" ", 1)[1]
    
    try:
        payload = jwt.decode(
            token, 
            config.JWT_SECRET, 
            algorithms=[config.JWT_ALGORITHM]
        )
        sub = payload.get("sub")
        return str(sub) if sub else None
    except jwt.ExpiredSignatureError:
        logger.debug("JWT token has expired.")
        return None
    except jwt.InvalidTokenError as e:
        logger.debug(f"Invalid JWT token: {e}")
        return None
    except Exception as e:
        logger.debug(f"Error decoding JWT: {e}")
        return None
