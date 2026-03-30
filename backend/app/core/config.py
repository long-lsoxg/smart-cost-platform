"""
核心配置
"""
from pydantic_settings import BaseSettings
from typing import Optional
import os

class Settings(BaseSettings):
    # 应用配置
    APP_NAME: str = "智能造价编制平台"
    DEBUG: bool = True
    API_PREFIX: str = "/api"
    
    # 数据库配置
    DATABASE_URL: str = os.getenv("DATABASE_URL", "postgresql://postgres:postgres@localhost:5432/smart_cost")
    
    # Neo4j 配置
    NEO4J_URI: str = os.getenv("NEO4J_URI", "bolt://localhost:7687")
    NEO4J_USER: str = os.getenv("NEO4J_USER", "neo4j")
    NEO4J_PASSWORD: str = os.getenv("NEO4J_PASSWORD", "password")
    
    # 文件存储配置
    STORAGE_TYPE: str = "local"  # local, minio, oss
    STORAGE_PATH: str = "/tmp/smart-cost-storage"
    MAX_FILE_SIZE: int = 100 * 1024 * 1024  # 100MB
    
    # API 配置
    EXTRACTION_API_URL: str = os.getenv("EXTRACTION_API_URL", "http://localhost:8001")
    PRICING_API_URL: str = os.getenv("PRICING_API_URL", "http://localhost:8002")
    KG_API_URL: str = os.getenv("KG_API_URL", "http://localhost:8003")
    
    # 认证配置
    SECRET_KEY: str = os.getenv("SECRET_KEY", "your-secret-key-change-in-production")
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60 * 24 * 7  # 7 天
    
    class Config:
        env_file = ".env"

settings = Settings()
