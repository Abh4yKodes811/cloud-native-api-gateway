"""
Middleware module for the Cloud-Native API Gateway.

This module implements custom middleware components such as rate limiting and structured logging.
"""

import time
import uuid
import logging
from datetime import datetime
from typing import Callable, Awaitable
from fastapi import Request, Response
from fastapi.responses import JSONResponse
from starlette.middleware.base import BaseHTTPMiddleware

from app.redis_client import get_redis_client
from app.auth import extract_jwt_sub
from app.routes.logs import recent_logs
from app.routes.metrics import metrics_data

logger = logging.getLogger("gateway")
logger.setLevel(logging.INFO)
if not logger.handlers:
    ch = logging.StreamHandler()
    formatter = logging.Formatter('%(asctime)s - %(name)s - %(levelname)s - %(message)s')
    ch.setFormatter(formatter)
    logger.addHandler(ch)

class RequestLoggingMiddleware(BaseHTTPMiddleware):
    """
    Middleware for structured logging, Request ID generation, and metrics tracking.
    """
    async def dispatch(self, request: Request, call_next: Callable[[Request], Awaitable[Response]]) -> Response:
        request_id = request.headers.get("X-Request-ID") or uuid.uuid4().hex
        request.state.request_id = request_id
        
        start_time = time.time()
        client_ip = request.client.host if request.client else "unknown"
        jwt_user = extract_jwt_sub(request) or "anonymous"
        
        response = None
        try:
            response = await call_next(request)
            return response
        finally:
            status_code = response.status_code if response else 500
            response_time = (time.time() - start_time) * 1000
            
            # 1. Update Metrics globally
            if status_code == 429:
                metrics_data["rate_limited_requests"] += 1
            elif status_code >= 400:
                metrics_data["failed_requests"] += 1
            else:
                metrics_data["successful_requests"] += 1
            
            metrics_data["total_requests"] += 1
            metrics_data["total_response_time"] += response_time
            if jwt_user and jwt_user != "anonymous":
                metrics_data["active_users"].add(jwt_user)

            # 2. Append to recent logs deque
            log_entry = {
                "timestamp": datetime.utcnow().isoformat(),
                "request_id": request_id,
                "ip": client_ip,
                "user": jwt_user,
                "method": request.method,
                "path": request.url.path,
                "status": status_code,
                "response_time_ms": round(response_time, 2)
            }
            recent_logs.append(log_entry)

            # 3. Log to console
            logger.info(
                f"RequestID={request_id} | IP={client_ip} | User={jwt_user} | "
                f"Method={request.method} | Path={request.url.path} | "
                f"Status={status_code} | Time={response_time:.2f}ms"
            )
            
            # 4. Attach Request ID to response
            if response:
                response.headers["X-Request-ID"] = request_id

class RateLimitMiddleware(BaseHTTPMiddleware):
    """
    Redis-based Sliding Window Log Rate Limiter middleware.
    
    Limits requests to a maximum of 5 requests per 60 seconds.
    Identifies clients by JWT 'sub' claim if available, falling back to IP address.
    """
    
    def __init__(self, app):
        super().__init__(app)
        self.rate_limit = 5
        self.window_seconds = 60
        self.redis_client = get_redis_client()
        
    async def dispatch(self, request: Request, call_next: Callable[[Request], Awaitable[Response]]) -> Response:
        """
        Process the request and apply rate limiting.
        """
        sub = extract_jwt_sub(request)
        if sub:
            redis_key = f"rate_limit:user:{sub}"
        else:
            client_ip = request.client.host if request.client else "unknown"
            redis_key = f"rate_limit:ip:{client_ip}"
        
        current_time = time.time()
        window_start = current_time - self.window_seconds
        reset_time = int(current_time + self.window_seconds)
        reset_time_str = str(reset_time)
        
        member_id = uuid.uuid4().hex
        pipeline = self.redis_client.pipeline(transaction=True)
        
        try:
            pipeline.zremrangebyscore(redis_key, 0, window_start)
            pipeline.zadd(redis_key, {member_id: current_time})
            pipeline.zcard(redis_key)
            pipeline.expire(redis_key, self.window_seconds)
            
            results = pipeline.execute()
            request_count = results[2]
            
        except Exception as e:
            logger.warning(f"Rate Limiter Redis Error: {e}")
            return await call_next(request)
            
        if request_count > self.rate_limit:
            request_id = getattr(request.state, "request_id", "unknown")
            return JSONResponse(
                status_code=429,
                content={
                    "error": "HTTP Error",
                    "message": "Rate limit exceeded. Try again later.",
                    "request_id": request_id
                },
                headers={
                    "X-RateLimit-Limit": str(self.rate_limit),
                    "X-RateLimit-Remaining": "0",
                    "X-RateLimit-Reset": reset_time_str,
                    "Retry-After": str(self.window_seconds),
                    "X-Request-ID": request_id
                }
            )
            
        remaining = max(0, self.rate_limit - request_count)
        
        response = await call_next(request)
        
        response.headers["X-RateLimit-Limit"] = str(self.rate_limit)
        response.headers["X-RateLimit-Remaining"] = str(remaining)
        response.headers["X-RateLimit-Reset"] = reset_time_str
        
        return response
