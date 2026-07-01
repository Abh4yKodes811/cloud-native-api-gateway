"""
Resource routing module for the Cloud-Native API Gateway.

This module defines the endpoints associated with general resources and routes them to the backend service.
"""

import httpx
from typing import Dict, Any
from fastapi import APIRouter, HTTPException

router = APIRouter(
    prefix="/api/v1",
    tags=["resource"]
)

BACKEND_URL = "http://backend:8001/resource"

@router.get("/resource", response_model=Dict[str, Any])
async def get_resource() -> Dict[str, Any]:
    """
    Handle GET requests to the /api/v1/resource endpoint.
    
    Forwards the request to the backend microservice.

    Returns:
        Dict[str, Any]: The JSON response from the backend service.
        
    Raises:
        HTTPException: If the backend service is unavailable.
    """
    try:
        async with httpx.AsyncClient() as client:
            response = await client.get(BACKEND_URL)
            response.raise_for_status()
            return response.json()
    except httpx.RequestError:
        raise HTTPException(status_code=503, detail="Backend service unavailable")
    except httpx.HTTPStatusError:
        raise HTTPException(status_code=503, detail="Backend service unavailable")
