import os
from fastapi import Header, HTTPException, status

EXPECTED_KEY = os.getenv("PYTHON_SERVICE_API_KEY", "dev-service-key-change-me")


def verify_service_key(x_service_key: str = Header(default="")):
    if EXPECTED_KEY and x_service_key != EXPECTED_KEY:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid or missing X-Service-Key header.",
        )
    return True
