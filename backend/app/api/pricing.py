"""
智能组价 API 路由
"""
from fastapi import APIRouter, HTTPException, Depends, BackgroundTasks
from sqlalchemy.orm import Session
import httpx

from app.models.database import QuantityExtraction, PricingResult, DataLineage
from app.core.database import get_db
from app.core.config import settings

router = APIRouter()

@router.post("/compose", summary="智能组价")
async def compose_pricing(
    extraction_id: int,
    background_tasks: BackgroundTasks = None,
    db: Session = Depends(get_db)
):
    """
    基于工程量提取结果进行智能组价
    """
    # 验证提取记录存在
    extraction = db.query(QuantityExtraction).filter(
        QuantityExtraction.id == extraction_id
    ).first()
    
    if not extraction:
        raise HTTPException(status_code=404, detail="提取记录不存在")
    
    if extraction.status != "completed":
        raise HTTPException(status_code=400, detail="工程量提取未完成")
    
    # 检查组价是否已存在
    existing_pricing = db.query(PricingResult).filter(
        PricingResult.extraction_id == extraction_id
    ).first()
    
    if existing_pricing:
        return {
            "pricing_id": existing_pricing.id,
            "status": existing_pricing.status,
            "message": "组价结果已存在"
        }
    
    # 创建组价记录
    pricing = PricingResult(
        extraction_id=extraction_id,
        status="pending"
    )
    db.add(pricing)
    db.commit()
    db.refresh(pricing)
    
    # 异步调用组价 API
    if background_tasks:
        background_tasks.add_task(
            call_pricing_api,
            pricing.id,
            extraction_id,
            extraction.extracted_data
        )
    
    return {
        "pricing_id": pricing.id,
        "status": "pending",
        "message": "智能组价任务已启动"
    }

async def call_pricing_api(pricing_id: int, extraction_id: int, extracted_data: dict):
    """调用组价 API（包含知识图谱匹配）"""
    db = next(get_db())
    try:
        async with httpx.AsyncClient() as client:
            # 调用知识图谱 API 进行智能匹配
            kg_response = await client.post(
                f"{settings.KG_API_URL}/match",
                json={"quantities": extracted_data},
                timeout=120.0
            )
            
            if kg_response.status_code == 200:
                kg_matches = kg_response.json()
                
                # 调用组价 API 计算价格
                pricing_response = await client.post(
                    f"{settings.PRICING_API_URL}/calculate",
                    json={
                        "quantities": extracted_data,
                        "matches": kg_matches
                    },
                    timeout=120.0
                )
                
                if pricing_response.status_code == 200:
                    pricing_data = pricing_response.json()
                    
                    # 更新组价结果
                    pricing = db.query(PricingResult).filter(
                        PricingResult.id == pricing_id
                    ).first()
                    pricing.pricing_data = pricing_data
                    pricing.kg_matches = kg_matches
                    pricing.total_amount = pricing_data.get("total_amount", 0)
                    pricing.status = "completed"
                    db.commit()
                    
                    # 创建数据血缘记录
                    lineage = DataLineage(
                        source_type="extraction",
                        source_id=extraction_id,
                        target_type="pricing",
                        target_id=pricing_id,
                        relation_type="derived_from",
                        metadata={"kg_matches_count": len(kg_matches)}
                    )
                    db.add(lineage)
                    db.commit()
    except Exception as e:
        pricing = db.query(PricingResult).filter(
            PricingResult.id == pricing_id
        ).first()
        pricing.status = "failed"
        db.commit()

@router.get("/{pricing_id}", summary="获取组价结果")
async def get_pricing_result(pricing_id: int, db: Session = Depends(get_db)):
    """获取组价结果详情"""
    pricing = db.query(PricingResult).filter(
        PricingResult.id == pricing_id
    ).first()
    
    if not pricing:
        raise HTTPException(status_code=404, detail="组价记录不存在")
    
    return {
        "id": pricing.id,
        "extraction_id": pricing.extraction_id,
        "pricing_data": pricing.pricing_data,
        "kg_matches": pricing.kg_matches,
        "total_amount": pricing.total_amount,
        "status": pricing.status,
        "created_at": pricing.created_at
    }
