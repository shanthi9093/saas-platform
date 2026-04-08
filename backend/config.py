from pydantic_settings import BaseSettings
from typing import Optional

class Settings(BaseSettings):
    DATABASE_URL: str = "sqlite:///./saas_platform.db"
    SECRET_KEY: str = "e13848a55b3c1e43ac1a0f8c464ae4abd258ed08ae81947e687e883e2c62a147"
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 1440
    STRIPE_SECRET_KEY: str = "sk_test_51TDjJfH7ReZJtuEsjcjpNoo9Chp4aWi9yT2i2JTDulLxRMaj6PetApOQ0EZivDo1yhOjQ0luY8l1MlICDHX06kmU00IHsbxMHW"
    STRIPE_WEBHOOK_SECRET: str = "whsec_4b1d7947a35e97ca5d59f90be72face3577efdcc3f6f93b5801a1bda39d1ee72"
    STRIPE_PRICE_ID: str = "price_1TJSfIH7ReZJtuEsFNxx36CY"
    FRONTEND_URL: str = "http://localhost:5173"

    class Config:
        env_file = ".env"
        extra = "ignore"

settings = Settings()
