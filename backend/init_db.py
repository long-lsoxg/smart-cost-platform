"""
数据库初始化脚本
"""
import sys
import os

# 添加项目路径
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from app.models.database import Base, engine
from loguru import logger

def init_database():
    """初始化数据库，创建所有表"""
    logger.info("开始初始化数据库...")
    
    try:
        # 创建所有表
        Base.metadata.create_all(bind=engine)
        logger.success("数据库表创建成功！")
        
        # 打印创建的表
        from sqlalchemy import inspect
        inspector = inspect(engine)
        tables = inspector.get_table_names()
        
        logger.info(f"已创建的表：{', '.join(tables)}")
        
    except Exception as e:
        logger.error(f"数据库初始化失败：{e}")
        raise

if __name__ == "__main__":
    init_database()
