"""
数据台账 API 路由
"""
from fastapi import APIRouter, HTTPException, Depends
from sqlalchemy.orm import Session
from typing import List
import json
import csv
from io import StringIO

from app.models.database import PricingResult, LedgerEntry, DataLineage
from app.core.database import get_db

router = APIRouter()

@router.post("/generate/{pricing_id}", summary="生成数据台账")
async def generate_ledger(pricing_id: int, db: Session = Depends(get_db)):
    """基于组价结果生成数据台账"""
    pricing = db.query(PricingResult).filter(
        PricingResult.id == pricing_id
    ).first()
    
    if not pricing:
        raise HTTPException(status_code=404, detail="组价记录不存在")
    
    if pricing.status != "completed":
        raise HTTPException(status_code=400, detail="组价未完成")
    
    # 检查是否已生成台账
    existing_entries = db.query(LedgerEntry).filter(
        LedgerEntry.pricing_id == pricing_id
    ).count()
    
    if existing_entries > 0:
        return {
            "message": "台账已存在",
            "entries_count": existing_entries
        }
    
    # 从组价数据生成台账条目
    pricing_data = pricing.pricing_data or {}
    items = pricing_data.get("items", [])
    
    entries = []
    for item in items:
        entry = LedgerEntry(
            pricing_id=pricing_id,
            item_code=item.get("code", ""),
            item_name=item.get("name", ""),
            quantity=item.get("quantity", 0),
            unit=item.get("unit", ""),
            unit_price=item.get("unit_price", 0),
            total_price=item.get("total_price", 0),
            source_trace={
                "pricing_id": pricing_id,
                "extraction_id": pricing.extraction_id
            }
        )
        entries.append(entry)
    
    if entries:
        db.add_all(entries)
        db.commit()
    
    return {
        "message": "台账生成成功",
        "entries_count": len(entries)
    }

@router.get("/{pricing_id}", summary="获取台账数据")
async def get_ledger(pricing_id: int, db: Session = Depends(get_db)):
    """获取指定组价的台账数据"""
    entries = db.query(LedgerEntry).filter(
        LedgerEntry.pricing_id == pricing_id
    ).all()
    
    total_amount = sum(e.total_price for e in entries)
    
    return {
        "pricing_id": pricing_id,
        "total_entries": len(entries),
        "total_amount": total_amount,
        "entries": [
            {
                "id": e.id,
                "item_code": e.item_code,
                "item_name": e.item_name,
                "quantity": e.quantity,
                "unit": e.unit,
                "unit_price": e.unit_price,
                "total_price": e.total_price
            }
            for e in entries
        ]
    }

@router.get("/{pricing_id}/download", summary="下载台账")
async def download_ledger(
    pricing_id: int,
    format: str = "csv",
    db: Session = Depends(get_db)
):
    """下载台账数据（支持 CSV/JSON 格式）"""
    entries = db.query(LedgerEntry).filter(
        LedgerEntry.pricing_id == pricing_id
    ).all()
    
    if not entries:
        raise HTTPException(status_code=404, detail="台账数据为空")
    
    if format == "json":
        data = [
            {
                "item_code": e.item_code,
                "item_name": e.item_name,
                "quantity": e.quantity,
                "unit": e.unit,
                "unit_price": e.unit_price,
                "total_price": e.total_price
            }
            for e in entries
        ]
        return {
            "filename": f"ledger_{pricing_id}.json",
            "content_type": "application/json",
            "data": data
        }
    
    elif format == "csv":
        output = StringIO()
        writer = csv.writer(output)
        writer.writerow(["项目编码", "项目名称", "数量", "单位", "单价", "合价"])
        for e in entries:
            writer.writerow([
                e.item_code,
                e.item_name,
                e.quantity,
                e.unit,
                e.unit_price / 100.0,  # 转换为元
                e.total_price / 100.0
            ])
        
        return {
            "filename": f"ledger_{pricing_id}.csv",
            "content_type": "text/csv",
            "data": output.getvalue()
        }
    
    else:
        raise HTTPException(status_code=400, detail="不支持的格式")

@router.get("/traceback/{entry_id}", summary="数据溯源")
async def traceback_data(entry_id: int, db: Session = Depends(get_db)):
    """追溯数据来源"""
    entry = db.query(LedgerEntry).filter(
        LedgerEntry.id == entry_id
    ).first()
    
    if not entry:
        raise HTTPException(status_code=404, detail="台账条目不存在")
    
    # 获取血缘关系
    lineage = db.query(DataLineage).filter(
        (DataLineage.target_type == "ledger") &
        (DataLineage.target_id == entry_id)
    ).all()
    
    return {
        "entry": {
            "id": entry.id,
            "item_code": entry.item_code,
            "item_name": entry.item_name,
            "source_trace": entry.source_trace
        },
        "lineage": [
            {
                "source_type": l.source_type,
                "source_id": l.source_id,
                "relation_type": l.relation_type,
                "metadata": l.metadata
            }
            for l in lineage
        ]
    }
