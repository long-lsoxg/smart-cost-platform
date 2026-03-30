"""
智能造价编制平台 - FastAPI 主应用
"""
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from loguru import logger
import sys

from app.api import drawings, extraction, pricing, ledger
from app.core.config import settings

# 配置日志
logger.remove()
logger.add(sys.stdout, level="INFO", format="<green>{time:YYYY-MM-DD HH:mm:ss}</green> | <level>{level}</level> | <level>{message}</level>")

app = FastAPI(
    title="智能造价编制平台 API",
    description="从图纸上传到造价台账形成的全流程自动化平台",
    version="1.0.0",
    docs_url="/docs",
    redoc_url="/redoc"
)

# CORS 配置
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # 生产环境需要限制
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# 注册路由
app.include_router(drawings.router, prefix="/api/drawings", tags=["图纸管理"])
app.include_router(extraction.router, prefix="/api/extraction", tags=["工程量提取"])
app.include_router(pricing.router, prefix="/api/pricing", tags=["智能组价"])
app.include_router(ledger.router, prefix="/api/ledger", tags=["数据台账"])

@app.get("/")
async def root():
    return {
        "message": "智能造价编制平台 API",
        "version": "1.0.0",
        "docs": "/docs"
    }

@app.get("/health")
async def health_check():
    return {"status": "healthy"}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
