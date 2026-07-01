"""
Redis client module for the Cloud-Native API Gateway.

This module handles the Redis connection and provides a reusable client.
"""

import redis
from app.config import config

# Create a reusable Redis connection using redis-py
_redis_client = redis.Redis(
    host=config.REDIS_HOST,
    port=config.REDIS_PORT,
    db=config.REDIS_DB,
    decode_responses=True
)

def get_redis_client() -> redis.Redis:
    """
    Get the configured Redis client instance.
    
    Returns:
        redis.Redis: The Redis client instance.
    """
    return _redis_client
