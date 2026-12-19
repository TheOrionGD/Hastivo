import os
from typing import List
from pydantic_settings import BaseSettings

class Settings(BaseSettings):
    PORT: int = 8000
    HOST: str = "0.0.0.0"
    ENVIRONMENT: str = "development"
    LOG_LEVEL: str = "info"
    GROQ_API_KEY: str = ""
    MODEL_NAME: str = "hastivo-isl-v2"
    SERVICE_NAME: str = "Hastivo Translation & Language Engine"
    API_VERSION: str = "1.0.0"
    ALLOWED_ORIGINS: str = "http://localhost:3000,http://localhost:5173,http://localhost:5000,http://127.0.0.1:3000,http://127.0.0.1:5000"

    @property
    def cors_origins(self) -> List[str]:
        return [o.strip() for o in self.ALLOWED_ORIGINS.split(",") if o.strip() and o.strip() != "*"]

    class Config:
        env_file = ".env"
        extra = "allow"

settings = Settings()
