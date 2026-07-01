from fastapi import APIRouter
from typing import Dict, Any

router = APIRouter(tags=["metrics"])

metrics_data = {
    "total_requests": 0,
    "successful_requests": 0,
    "failed_requests": 0,
    "rate_limited_requests": 0,
    "total_response_time": 0.0,
    "active_users": set()
}

@router.get("/metrics", response_model=Dict[str, Any])
async def get_metrics() -> Dict[str, Any]:
    """
    Returns aggregated metrics for the dashboard.
    """
    avg_resp = (metrics_data["total_response_time"] / metrics_data["total_requests"]) if metrics_data["total_requests"] > 0 else 0
    return {
        "total_requests": metrics_data["total_requests"],
        "successful_requests": metrics_data["successful_requests"],
        "failed_requests": metrics_data["failed_requests"],
        "rate_limited_requests": metrics_data["rate_limited_requests"],
        "average_response_time": float(f"{avg_resp:.2f}"),
        "active_users": len(metrics_data["active_users"])
    }
