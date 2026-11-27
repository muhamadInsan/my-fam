import os
from pydantic_settings import BaseSettings

class Settings(BaseSettings):
    PROJECT_NAME: str = "My Fam API"
    VERSION: str = "2.0.0"
    API_V1_STR: str = "/api"
    DATABASE_URL: str = os.getenv(
        "DATABASE_URL",
        "postgresql://myfam:myfam_secret@localhost:5432/myfam_db"
    )
    # Fallback to sqlite if postgres is not available during standalone local runs
    SQLITE_FALLBACK_URL: str = "sqlite:///./myfam_local.db"
    CORS_ORIGINS: list = [
        "http://localhost:3000",
        "http://localhost:8080",
        "http://127.0.0.1:3000",
        "http://127.0.0.1:8080",
        "*"
    ]

    class Config:
        case_sensitive = True

settings = Settings()
