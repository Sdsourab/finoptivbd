import os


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

        # Contact / email forwarding configuration
        self.owner_email = (
            os.environ.get("OWNER_EMAIL")
            or os.environ.get("NEXT_PUBLIC_OWNER_EMAIL")
            or "sourabdey.vii@gmail.com"
        ).strip()
        self.resend_api_key = os.environ.get("RESEND_API_KEY", "").strip()
        self.resend_from_email = os.environ.get(
            "RESEND_FROM_EMAIL", "Finoptiv <onboarding@resend.dev>"
        ).strip()
        prod_host = os.environ.get("VERCEL_PROJECT_PRODUCTION_URL", "").strip()
        self.site_url = (
            os.environ.get("NEXT_PUBLIC_SITE_URL", "").strip()
            or (f"https://{prod_host.removeprefix('https://').removeprefix('http://')}" if prod_host else "")
            or "https://finoptivbd.vercel.app"
        ).rstrip("/")


settings = Settings()
