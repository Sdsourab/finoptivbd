import os
from urllib.parse import urlparse


class Settings:
    """Application configuration.

    Supports Supabase's current publishable/secret API keys and the legacy
    anon/service_role keys during migration. The secret key is server-only.
    """

    def __init__(self) -> None:
        self.supabase_url = (
            os.environ.get("SUPABASE_URL")
            or os.environ.get("NEXT_PUBLIC_SUPABASE_URL", "")
        ).strip()

        self.supabase_secret_key = os.environ.get("SUPABASE_SECRET_KEY", "").strip()
        self.supabase_service_role_key = os.environ.get(
            "SUPABASE_SERVICE_ROLE_KEY", ""
        ).strip()
        self.supabase_api_key = (
            self.supabase_secret_key or self.supabase_service_role_key
        )

        self.supabase_jwt_secret = os.environ.get("SUPABASE_JWT_SECRET", "").strip()

        origins = os.environ.get("ALLOWED_ORIGINS", "")
        self.allowed_origins = [o.strip() for o in origins.split(",") if o.strip()]

        configured_image_hosts = os.environ.get("IMAGE_ALLOWED_HOSTS", "")
        env_hosts = {
            host.strip().lower()
            for host in configured_image_hosts.split(",")
            if host.strip()
        }
        supabase_host = urlparse(self.supabase_url).hostname if self.supabase_url else None
        if supabase_host:
            env_hosts.add(supabase_host.lower())
        self.image_allowed_hosts = env_hosts


settings = Settings()
