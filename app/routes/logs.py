from typing import List, Dict, Any
from fastapi import APIRouter
from collections import deque

router = APIRouter(tags=["logs"])

recent_logs: deque = deque(maxlen=200)

@router.get("/logs", response_model=List[Dict[str, Any]])
async def get_logs() -> List[Dict[str, Any]]:
    """
    Exposes recent gateway logs for dashboard viewing.
    """
    # Return reversed so newest are first
    return list(recent_logs)[::-1]
