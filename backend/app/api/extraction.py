"""
工程量提取 API 路由
"""
from fastapi import APIRouter, HTTPException, Depends, BackgroundTasks
from sqlalchemy.orm import Session
from typing import Optional
import httpx

from app.models.database import QuantityExtraction, Drawing
from app.core.database import get_db
from app.core.config import settings

router = APIRouter()

@router.post("/extract", summary="工程量提取")
async def extract_quantities(
    drawing_id: int,
    version_id: Optional[int] = None,
    format_template: str = "default",
    background_tasks: BackgroundTasks = None,
    db: Session = Depends(get_db)
):
    """
    启动工程量提取任务
    """
    # 验证图纸存在
    drawing = db.query(Drawing).filter(Drawing.id == drawing_id).first()
    if not drawing:
        raise HTTPException(status_code=404, detail="图纸不存在")
    
    # 创建提取记录
    extraction = QuantityExtraction(
        drawing_id=drawing_id,
        version_id=version_id,
        extraction_type="表格",
        format_template=format_template,
        status="pending"
    )
    db.add(extraction)
    db.commit()
    db.refresh(extraction)
    
    # 异步调用提取 API
    if background_tasks:
        background_tasks.add_task(
            call_extraction_api,
            extraction.id,
            drawing.file_path,
            format_template
        )
    
    return {
        "extraction_id": extraction.id,
        "status": "pending",
        "message": "工程量提取任务已启动"
    }

async def call_extraction_api(extraction_id: int, file_path: str, template: str):
    """调用工程量提取 API（异步）"""
    db = next(get_db())
    try:
        async with httpx.AsyncClient() as client:
            # TODO: 调用实际的提取 API
            response = await client.post(
                f"{settings.EXTRACTION_API_URL}/extract",
                json={"file_path": file_path, "template": template},
                timeout=300.0
            )
            
            if response.status_code == 200:
                extraction = db.query(QuantityExtraction).filter(
                    QuantityExtraction.id == extraction_id
                ).first()
                extraction.status = "completed"
                extraction.extracted_data = response.json()
                db.commit()
    except Exception as e:
        extraction = db.query(QuantityExtraction).filter(
            QuantityExtraction.id == extraction_id
        ).first()
        extraction.status = "failed"
        extraction.api_call_log = {"error": str(e)}
        db.commit()

@router.get("/{extraction_id}", summary="获取提取结果")
async def get_extraction_result(extraction_id: int, db: Session = Depends(get_db)):
    """获取工程量提取结果"""
    extraction = db.query(QuantityExtraction).filter(
        QuantityExtraction.id == extraction_id
    ).first()
    
    if not extraction:
        raise HTTPException(status_code=404, detail="提取记录不存在")
    
    return {
        "id": extraction.id,
        "drawing_id": extraction.drawing_id,
        "status": extraction.status,
        "extraction_type": extraction.extraction_type,
        "extracted_data": extraction.extracted_data,
        "created_at": extraction.created_at,
        "completed_at": extraction.completed_at
    }

@router.get("/drawing/{drawing_id}", summary="获取图纸的所有提取记录")
async def get_drawing_extractions(drawing_id: int, db: Session = Depends(get_db)):
    """获取指定图纸的所有工程量提取记录"""
    extractions = db.query(QuantityExtraction).filter(
        QuantityExtraction.drawing_id == drawing_id
    ).order_by(QuantityExtraction.created_at.desc()).all()
    
    return {
        "total": len(extractions),
        "items": [
            {
                "id": e.id,
                "version_id": e.version_id,
                "status": e.status,
                "created_at": e.created_at
            }
            for e in extractions
        ]
    }
