"""
Main application module for the Backend Microservice.

This module initializes the backend FastAPI application.
"""

from datetime import datetime
from typing import Dict
from fastapi import FastAPI

app = FastAPI(
    title="Backend Microservice",
    version="1.0.0",
    description="Backend microservice handling resource requests.",
)

@app.get("/resource", response_model=Dict[str, str])
async def get_resource() -> Dict[str, str]:
    """
    Handle GET requests to the /resource endpoint.

    Returns:
        Dict[str, str]: A JSON response indicating successful processing.
    """
    return {
        "service": "Backend Microservice",
        "status": "success",
        "message": "Request processed successfully",
        "timestamp": datetime.utcnow().isoformat()
    }
