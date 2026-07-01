"""
Health check module for the Cloud-Native API Gateway.
"""

import httpx
import time
from datetime import datetime
from typing import Dict, Any
from fastapi import APIRouter
from app.redis_client import get_redis_client

router = APIRouter(tags=["health"])

@router.get("/health", response_model=Dict[str, Any])
async def get_health() -> Dict[str, Any]:
    """
    Health check endpoint to monitor the gateway, Redis, and backend microservice.
    """
    redis_status = "disconnected"
    try:
        redis_client = get_redis_client()
        if redis_client.ping():
            redis_status = "connected"
    except Exception:
        pass
        
    backend_status = "unreachable"
    try:
        async with httpx.AsyncClient() as client:
            resp = await client.get("http://backend:8001/resource", timeout=2.0)
            if resp.status_code == 200:
                backend_status = "reachable"
    except Exception:
        pass

    # Read START_TIME from main module to calculate uptime
    from app.main import START_TIME
    uptime_seconds = time.time() - START_TIME

    overall_status = "healthy" if (redis_status == "connected" and backend_status == "reachable") else "degraded"

    return {
        "status": overall_status,
        "gateway": "running",
        "redis": redis_status,
        "backend": backend_status,
        "version": "1.0.0",
        "uptime": f"{uptime_seconds:.2f}s",
        "timestamp": datetime.utcnow().isoformat()
    }
