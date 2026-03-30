"""
图纸管理 API 路由
"""
from fastapi import APIRouter, UploadFile, File, HTTPException, Depends, Query
from sqlalchemy.orm import Session
from typing import List, Optional
import shutil
import os
from datetime import datetime

from app.models.database import Drawing, DrawingVersion, DrawingStatus, VersionStatus
from app.core.database import get_db
from app.core.config import settings

router = APIRouter()

@router.post("/upload", summary="上传图纸")
async def upload_drawing(
    file: UploadFile = File(..., description="图纸文件 (PDF/DWG/IMG)"),
    name: str = Query(..., description="图纸名称"),
    db: Session = Depends(get_db)
):
    """
    上传图纸文件，创建初始版本
    """
    # 验证文件类型
    allowed_types = ["application/pdf", "image/jpeg", "image/png", "image/dwg"]
    if file.content_type not in allowed_types:
        raise HTTPException(status_code=400, detail="不支持的文件类型")
    
    # 创建存储目录
    storage_dir = f"{settings.STORAGE_PATH}/drawings/{datetime.now().strftime('%Y%m%d')}"
    os.makedirs(storage_dir, exist_ok=True)
    
    # 保存文件
    file_ext = file.filename.split(".")[-1] if "." in file.filename else "pdf"
    file_name = f"{datetime.now().strftime('%Y%m%d%H%M%S')}_{name}.{file_ext}"
    file_path = f"{storage_dir}/{file_name}"
    
    with open(file_path, "wb") as buffer:
        shutil.copyfileobj(file.file, buffer)
    
    # 创建数据库记录
    drawing = Drawing(
        name=name,
        file_path=file_path,
        file_type=file_ext.upper(),
        file_size=file.size,
        status=DrawingStatus.PROCESSING
    )
    db.add(drawing)
    db.commit()
    db.refresh(drawing)
    
    # 创建初始版本
    version = DrawingVersion(
        drawing_id=drawing.id,
        version_number=1,
        file_path=file_path,
        status=VersionStatus.PUBLISHED
    )
    db.add(version)
    db.commit()
    
    return {
        "id": drawing.id,
        "name": drawing.name,
        "status": drawing.status,
        "version": 1,
        "message": "图纸上传成功，正在处理"
    }

@router.get("/{drawing_id}", summary="获取图纸详情")
async def get_drawing(drawing_id: int, db: Session = Depends(get_db)):
    """获取图纸详细信息及所有版本"""
    drawing = db.query(Drawing).filter(Drawing.id == drawing_id).first()
    if not drawing:
        raise HTTPException(status_code=404, detail="图纸不存在")
    
    versions = db.query(DrawingVersion).filter(
        DrawingVersion.drawing_id == drawing_id
    ).order_by(DrawingVersion.version_number.desc()).all()
    
    return {
        "id": drawing.id,
        "name": drawing.name,
        "file_type": drawing.file_type,
        "file_size": drawing.file_size,
        "status": drawing.status,
        "created_at": drawing.created_at,
        "versions": [
            {
                "id": v.id,
                "version_number": v.version_number,
                "change_description": v.change_description,
                "status": v.status,
                "created_at": v.created_at
            }
            for v in versions
        ]
    }

@router.post("/{drawing_id}/versions", summary="上传新版本")
async def create_version(
    drawing_id: int,
    file: UploadFile = File(...),
    change_description: str = Query(None, description="变更说明"),
    db: Session = Depends(get_db)
):
    """为现有图纸上传新版本"""
    drawing = db.query(Drawing).filter(Drawing.id == drawing_id).first()
    if not drawing:
        raise HTTPException(status_code=404, detail="图纸不存在")
    
    # 获取最新版本号
    latest_version = db.query(DrawingVersion).filter(
        DrawingVersion.drawing_id == drawing_id
    ).order_by(DrawingVersion.version_number.desc()).first()
    
    # 保存新文件
    storage_dir = f"{settings.STORAGE_PATH}/drawings/{datetime.now().strftime('%Y%m%d')}"
    os.makedirs(storage_dir, exist_ok=True)
    file_ext = file.filename.split(".")[-1] if "." in file.filename else "pdf"
    file_name = f"{datetime.now().strftime('%Y%m%d%H%M%S')}_{drawing.name}_v{latest_version.version_number + 1}.{file_ext}"
    file_path = f"{storage_dir}/{file_name}"
    
    with open(file_path, "wb") as buffer:
        shutil.copyfileobj(file.file, buffer)
    
    # 创建新版本
    new_version = DrawingVersion(
        drawing_id=drawing_id,
        version_number=latest_version.version_number + 1,
        file_path=file_path,
        change_description=change_description,
        parent_version_id=latest_version.id,
        status=VersionStatus.PUBLISHED
    )
    db.add(new_version)
    db.commit()
    
    return {
        "version_number": new_version.version_number,
        "message": "新版本创建成功"
    }

@router.get("/{drawing_id}/compare", summary="版本对比")
async def compare_versions(
    drawing_id: int,
    version1: int = Query(..., description="版本 1 号"),
    version2: int = Query(..., description="版本 2 号"),
    db: Session = Depends(get_db)
):
    """对比两个版本的数据差异"""
    v1 = db.query(DrawingVersion).filter(
        DrawingVersion.drawing_id == drawing_id,
        DrawingVersion.version_number == version1
    ).first()
    
    v2 = db.query(DrawingVersion).filter(
        DrawingVersion.drawing_id == drawing_id,
        DrawingVersion.version_number == version2
    ).first()
    
    if not v1 or not v2:
        raise HTTPException(status_code=404, detail="版本不存在")
    
    # TODO: 实现实际的版本对比逻辑
    return {
        "version1": version1,
        "version2": version2,
        "changes": {
            "added": [],
            "removed": [],
            "modified": []
        },
        "message": "版本对比完成（待实现完整对比逻辑）"
    }

@router.get("/", summary="获取图纸列表")
async def list_drawings(
    skip: int = Query(0, ge=0),
    limit: int = Query(10, ge=1, le=100),
    db: Session = Depends(get_db)
):
    """获取图纸列表"""
    drawings = db.query(Drawing).offset(skip).limit(limit).all()
    total = db.query(Drawing).count()
    
    return {
        "total": total,
        "items": [
            {
                "id": d.id,
                "name": d.name,
                "file_type": d.file_type,
                "status": d.status,
                "created_at": d.created_at
            }
            for d in drawings
        ]
    }
