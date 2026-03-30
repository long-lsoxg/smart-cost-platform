"""
数据库模型定义
"""
from sqlalchemy import Column, Integer, String, DateTime, Text, JSON, ForeignKey, Enum as SQLEnum
from sqlalchemy.orm import relationship, declarative_base
from sqlalchemy.sql import func
import enum

Base = declarative_base()

class DrawingStatus(str, enum.Enum):
    UPLOADING = "uploading"
    PROCESSING = "processing"
    READY = "ready"
    FAILED = "failed"

class VersionStatus(str, enum.Enum):
    DRAFT = "draft"
    PUBLISHED = "published"
    ARCHIVED = "archived"

class Drawing(Base):
    """图纸主表"""
    __tablename__ = "drawings"
    
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(255), nullable=False, comment="图纸名称")
    file_path = Column(String(500), nullable=False, comment="文件存储路径")
    file_type = Column(String(50), comment="文件类型：PDF/DWG/IMG")
    file_size = Column(Integer, comment="文件大小 (bytes)")
    status = Column(SQLEnum(DrawingStatus), default=DrawingStatus.UPLOADING)
    created_by = Column(String(100), comment="创建人")
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())
    
    # 关联
    versions = relationship("DrawingVersion", back_populates="drawing", cascade="all, delete-orphan")
    extractions = relationship("QuantityExtraction", back_populates="drawing", cascade="all, delete-orphan")

class DrawingVersion(Base):
    """图纸版本表"""
    __tablename__ = "drawing_versions"
    
    id = Column(Integer, primary_key=True, index=True)
    drawing_id = Column(Integer, ForeignKey("drawings.id"), nullable=False)
    version_number = Column(Integer, nullable=False, comment="版本号 (1,2,3...)")
    file_path = Column(String(500), nullable=False, comment="版本文件路径")
    change_description = Column(Text, comment="变更说明")
    status = Column(SQLEnum(VersionStatus), default=VersionStatus.DRAFT)
    parent_version_id = Column(Integer, ForeignKey("drawing_versions.id"), comment="父版本 ID")
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    
    # 关联
    drawing = relationship("Drawing", back_populates="versions")
    extraction = relationship("QuantityExtraction", uselist=False, back_populates="version")

class QuantityExtraction(Base):
    """工程量提取记录表"""
    __tablename__ = "quantity_extractions"
    
    id = Column(Integer, primary_key=True, index=True)
    drawing_id = Column(Integer, ForeignKey("drawings.id"), nullable=False)
    version_id = Column(Integer, ForeignKey("drawing_versions.id"), comment="关联版本")
    extraction_type = Column(String(50), comment="提取类型：表格/文本/混合")
    extracted_data = Column(JSON, comment="提取的数据 (JSON 格式)")
    format_template = Column(String(200), comment="使用的格式模板")
    status = Column(String(50), default="pending", comment="状态：pending/processing/completed/failed")
    api_call_log = Column(JSON, comment="API 调用日志")
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    completed_at = Column(DateTime(timezone=True), comment="完成时间")
    
    # 关联
    drawing = relationship("Drawing", back_populates="extractions")
    version = relationship("DrawingVersion", back_populates="extraction")
    pricing = relationship("PricingResult", back_populates="extraction", uselist=False)

class PricingResult(Base):
    """组价结果表"""
    __tablename__ = "pricing_results"
    
    id = Column(Integer, primary_key=True, index=True)
    extraction_id = Column(Integer, ForeignKey("quantity_extractions.id"), nullable=False)
    pricing_data = Column(JSON, comment="组价数据 (JSON)")
    kg_matches = Column(JSON, comment="知识图谱匹配结果")
    total_amount = Column(Integer, comment="总金额 (分)")
    status = Column(String(50), default="pending")
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    
    # 关联
    extraction = relationship("QuantityExtraction", back_populates="pricing")
    ledger_entries = relationship("LedgerEntry", back_populates="pricing", cascade="all, delete-orphan")

class LedgerEntry(Base):
    """数据台账表"""
    __tablename__ = "ledger_entries"
    
    id = Column(Integer, primary_key=True, index=True)
    pricing_id = Column(Integer, ForeignKey("pricing_results.id"), nullable=False)
    item_code = Column(String(100), index=True, comment="项目编码")
    item_name = Column(String(255), comment="项目名称")
    quantity = Column(Integer, comment="数量")
    unit = Column(String(50), comment="单位")
    unit_price = Column(Integer, comment="单价 (分)")
    total_price = Column(Integer, comment="合价 (分)")
    source_trace = Column(JSON, comment="溯源信息：{extraction_id, version_id, drawing_id}")
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    
    # 关联
    pricing = relationship("PricingResult", back_populates="ledger_entries")

class DataLineage(Base):
    """数据血缘追踪表"""
    __tablename__ = "data_lineage"
    
    id = Column(Integer, primary_key=True, index=True)
    source_type = Column(String(50), comment="来源类型：drawing/extraction/pricing/ledger")
    source_id = Column(Integer, comment="来源 ID")
    target_type = Column(String(50), comment="目标类型")
    target_id = Column(Integer, comment="目标 ID")
    relation_type = Column(String(50), comment="关系类型：derived_from/updated_from/merged_into")
    metadata = Column(JSON, comment="附加元数据")
    created_at = Column(DateTime(timezone=True), server_default=func.now())
