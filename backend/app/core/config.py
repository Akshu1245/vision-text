import json
import os
from pathlib import Path

from pydantic import Field, field_validator
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    PROJECT_NAME: str = "Vision Text"
    API_V1_STR: str = "/api/v1"
    ENVIRONMENT: str = "development"
    DEBUG: bool = False
    DATABASE_URL: str = Field(..., description="MySQL async connection URL supplied through the environment")
    JWT_SECRET: str = Field(min_length=32)
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = Field(default=30, ge=5, le=1440)
    REFRESH_TOKEN_EXPIRE_DAYS: int = Field(default=7, ge=1, le=30)
    UPLOAD_DIR: str = "uploads"
    REPORT_DIR: str = "reports"
    MAX_UPLOAD_SIZE_MB: int = Field(default=20, ge=1, le=50)
    ALLOWED_EXTENSIONS: set[str] = {"png", "jpg", "jpeg"}
    BACKEND_CORS_ORIGINS: list[str] = ["http://localhost:5173"]
    DEMO_MODE: bool = True
    MODEL_DIR: str = "models/deployment_models"
    PRIMARY_MODEL: str = "patchcore"
    SUPPORTED_CATEGORIES: set[str] = {"bottle", "cable", "capsule"}
    ML_CONFIDENCE_THRESHOLD: float = Field(default=0.75, ge=0, le=1)
    DOCS_ENABLED: bool = False
    ADMIN_EMAIL: str | None = None
    ADMIN_PASSWORD: str | None = None
    ADMIN_NAME: str = "Vision Text Administrator"

    model_config = SettingsConfigDict(
        env_file=Path(__file__).resolve().parents[2] / ".env",
        env_file_encoding="utf-8",
        extra="ignore",
    )

    @field_validator("BACKEND_CORS_ORIGINS", mode="before")
    @classmethod
    def parse_cors(cls, value):
        if isinstance(value, str):
            return json.loads(value) if value.startswith("[") else [item.strip() for item in value.split(",") if item.strip()]
        return value

    @property
    def BASE_DIR(self) -> str:
        return str(Path(__file__).resolve().parents[2])

    @property
    def MAX_UPLOAD_SIZE_BYTES(self) -> int:
        return self.MAX_UPLOAD_SIZE_MB * 1024 * 1024

    @property
    def abs_upload_dir(self) -> str:
        path = Path(self.BASE_DIR, self.UPLOAD_DIR)
        path.mkdir(parents=True, exist_ok=True)
        return str(path)

    @property
    def abs_report_dir(self) -> str:
        path = Path(self.BASE_DIR, self.REPORT_DIR)
        path.mkdir(parents=True, exist_ok=True)
        return str(path)

    @property
    def abs_model_dir(self) -> str:
        return str(Path(self.BASE_DIR, self.MODEL_DIR))

    @property
    def trained_models_ready(self) -> bool:
        base = Path(self.abs_model_dir)
        return all((base / self.PRIMARY_MODEL / f"{category}.ckpt").is_file() for category in self.SUPPORTED_CATEGORIES)


settings = Settings()
