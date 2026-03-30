# Services - 业务逻辑层

本目录存放后端业务逻辑服务。

## 目录结构

```
services/
├── drawing_service.py      # 图纸业务逻辑
├── extraction_service.py   # 工程量提取业务逻辑
├── pricing_service.py      # 组价业务逻辑
└── ledger_service.py       # 台账业务逻辑
```

## 职责说明

Services 层负责：
- 业务逻辑处理
- 数据验证与转换
- 调用外部 API（extraction-api, pricing-api, kg-api）
- 数据库事务管理

## 待开发服务清单

### drawing_service.py
- [ ] create_drawing - 创建图纸记录
- [ ] get_drawing - 获取图纸详情
- [ ] update_drawing - 更新图纸
- [ ] delete_drawing - 删除图纸
- [ ] upload_version - 上传新版本
- [ ] compare_versions - 版本对比

### extraction_service.py
- [ ] start_extraction - 启动提取任务
- [ ] get_extraction_result - 获取提取结果
- [ ] call_extraction_api - 调用外部提取 API

### pricing_service.py
- [ ] start_pricing - 启动组价任务
- [ ] get_pricing_result - 获取组价结果
- [ ] call_kg_api - 调用知识图谱 API
- [ ] call_pricing_api - 调用组价 API

### ledger_service.py
- [ ] generate_ledger - 生成台账
- [ ] get_ledger - 获取台账
- [ ] export_ledger - 导出台账（CSV/Excel）
- [ ] trace_lineage - 数据溯源

---
**状态**: 📐 设计中
