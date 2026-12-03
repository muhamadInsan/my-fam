from pydantic_settings import BaseSettings

class Settings(BaseSettings):
    PROJECT_NAME: str = "My Fam API"
    VERSION: str = "2.0.0"
    API_V1_STR: str = "/api"
    DATABASE_URL: str = "postgresql://myfam@localhost:5432/myfam_db"
    # Fallback to sqlite if postgres is not available during standalone local runs
    SQLITE_FALLBACK_URL: str = "sqlite:///./myfam_local.db"
    MYFAM_ADMIN_PASSWORD: str | None = None
    MIDTRANS_SERVER_KEY: str = ""
    MIDTRANS_CLIENT_KEY: str = ""
    MIDTRANS_IS_PRODUCTION: bool = False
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
