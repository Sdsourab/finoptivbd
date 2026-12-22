import logging
from functools import lru_cache

import jwt
from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from jwt import PyJWKClient
from jwt.exceptions import PyJWKClientConnectionError
from supabase import Client

from app.core.config import settings
from app.db.supabase_client import get_supabase

logger = logging.getLogger(__name__)

bearer_scheme = HTTPBearer(auto_error=False)
_ASYMMETRIC_ALGS = ("ES256", "RS256")


@lru_cache(maxsize=1)
def _get_jwks_client(supabase_url: str) -> PyJWKClient:
    """Create a cached JWKS client for Supabase asymmetric signing keys."""
    jwks_url = f"{supabase_url.rstrip('/')}/auth/v1/.well-known/jwks.json"
    return PyJWKClient(jwks_url, cache_keys=True, timeout=5)


def _decode_token(token: str) -> dict:
    """Verify Supabase access tokens against the token's declared algorithm."""
    try:
        header = jwt.get_unverified_header(token)
    except jwt.PyJWTError as exc:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid or expired token",
        ) from exc

    alg = header.get("alg")
    supabase_url = settings.supabase_url.rstrip("/")
    expected_issuer = f"{supabase_url}/auth/v1" if supabase_url else None
    decode_kwargs: dict = {"audience": "authenticated"}
    if expected_issuer:
        decode_kwargs["issuer"] = expected_issuer

    if alg in _ASYMMETRIC_ALGS:
        if not supabase_url:
            raise HTTPException(
                status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
                detail="Supabase URL is not configured for JWT verification.",
            )
        try:
            signing_key = _get_jwks_client(supabase_url).get_signing_key_from_jwt(token)
            return jwt.decode(
                token,
                signing_key.key,
                algorithms=[alg],
                **decode_kwargs,
            )
        except PyJWKClientConnectionError as exc:
            logger.warning("Supabase JWKS endpoint unreachable: %s", type(exc).__name__)
            raise HTTPException(
                status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
                detail="Authentication service is temporarily unavailable.",
            ) from exc
        except jwt.PyJWTError as exc:
            logger.warning("Modern Supabase JWT verification failed: %s", type(exc).__name__)
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Invalid or expired token",
            ) from exc

    if alg == "HS256":
        legacy_secret = settings.supabase_jwt_secret
        if not legacy_secret:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Token verification failed. Check the Supabase JWT signing-key configuration.",
            )
        try:
            return jwt.decode(
                token,
                legacy_secret,
                algorithms=["HS256"],
                **decode_kwargs,
            )
        except jwt.PyJWTError as exc:
            logger.warning("Legacy Supabase JWT verification failed: %s", type(exc).__name__)
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Invalid or expired token",
            ) from exc

    raise HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Unsupported token signing algorithm.",
    )


async def get_current_admin(
    credentials: HTTPAuthorizationCredentials | None = Depends(bearer_scheme),
    supabase: Client = Depends(get_supabase),
) -> str:
    """Verify the user's Supabase JWT and confirm registration in public.admins."""
    if credentials is None:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Missing bearer token",
        )

    payload = _decode_token(credentials.credentials)
    user_id = payload.get("sub")
    if not user_id:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Token missing subject",
        )

    try:
        result = (
            supabase.table("admins")
            .select("id")
            .eq("id", user_id)
            .limit(1)
            .execute()
        )
    except Exception as exc:
        logger.exception("Supabase admin membership lookup failed")
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail=(
                "Admin verification could not reach Supabase. "
                "Check the admins table migration and backend key."
            ),
        ) from exc

    if not result.data:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="This account is not registered as a Finoptiv admin.",
        )

    return user_id
