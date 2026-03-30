# Tests - 测试目录

本目录存放后端测试代码。

## 目录结构

```
tests/
├── test_api/          # API 接口测试
│   ├── test_drawings.py
│   ├── test_extraction.py
│   ├── test_pricing.py
│   └── test_ledger.py
└── test_services/     # 服务层测试
    ├── test_drawing_service.py
    ├── test_extraction_service.py
    ├── test_pricing_service.py
    └── test_ledger_service.py
```

## 测试框架

- pytest
- pytest-asyncio (异步测试)
- httpx (API 测试)
- pytest-cov (覆盖率)

## 待开发测试清单

### API 测试
- [ ] 图纸 CRUD 测试
- [ ] 工程量提取测试
- [ ] 智能组价测试
- [ ] 数据台账测试

### 服务测试
- [ ] 图纸业务逻辑测试
- [ ] 提取业务逻辑测试
- [ ] 组价业务逻辑测试
- [ ] 台账业务逻辑测试

---
**状态**: 📐 设计中
