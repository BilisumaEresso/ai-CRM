from dotenv import load_dotenv
from pydantic_settings import BaseSettings

# Load .env into the environment, so Pydantic AI also finds GEMINI_API_KEY / GOOGLE_API_KEY.
load_dotenv()


class Settings(BaseSettings):
    google_client_id: str
    google_client_secret: str
    google_refresh_token: str
    database_url: str
    classifier_model: str = "google:gemini-3.5-flash-lite,google:gemini-3.1-flash-lite"
    agent_model: str = "google:gemini-3.6-flash,google:gemini-3.8-flash,google:gemini-3.5-flash-lite"
    poll_interval_seconds: int = 60
    dashboard_username: str = "admin"
    dashboard_password: str = ""
    resend_api_key: str = ""
    resend_from_email: str = "Harbor & Pine Alerts <onboarding@resend.dev>"
    alert_email: str = ""
    cron_secret: str = ""
    backend_api_secret: str = ""


settings = Settings()  # type: ignore[call-arg]
