# 智能造价编制平台 - 架构设计文档

**版本**: 1.0  
**创建日期**: 2026-03-14  
**最后更新**: 2026-03-14  
**状态**: 📐 设计中

---

## 🏗️ 系统架构总览

```
┌─────────────────────────────────────────────────────────────────────┐
│                           用户层 (User Layer)                        │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐                  │
│  │  图纸管理   │  │  工程量提取  │  │  智能组价   │  │  数据台账    │
│  └─────────────┘  └─────────────┘  └─────────────┘  └─────────────┘
└─────────────────────────────────────────────────────────────────────┘
                                ↓
┌─────────────────────────────────────────────────────────────────────┐
│                         前端层 (Frontend Layer)                      │
│  React 18 + TypeScript + Ant Design 5 + Vite                        │
│  ┌─────────────────────────────────────────────────────────────┐    │
│  │  Pages: DrawingList, DrawingDetail, ExtractionResult,       │    │
│  │         PricingResult, LedgerView                           │    │
│  │  Components: [待开发] Table, Upload, VersionDiff, etc.      │    │
│  │  Services: API 调用封装                                      │    │
│  │  Utils: [待开发] 数据转换、格式化工具                        │    │
│  └─────────────────────────────────────────────────────────────┘    │
└─────────────────────────────────────────────────────────────────────┘
                                ↓ HTTP/REST API
┌─────────────────────────────────────────────────────────────────────┐
│                         后端层 (Backend Layer)                       │
│  FastAPI + PostgreSQL + Neo4j                                       │
│  ┌─────────────────────────────────────────────────────────────┐    │
│  │  API Routes (app/api/)                                      │    │
│  │  ├── drawings.py      - 图纸 CRUD、版本管理、对比            │    │
│  │  ├── extraction.py    - 工程量提取任务管理                   │    │
│  │  ├── pricing.py       - 智能组价任务管理                     │    │
│  │  └── ledger.py        - 数据台账生成、查询、导出             │    │
│  ├─────────────────────────────────────────────────────────────┤    │
│  │  Services (app/services/) [待开发]                          │    │
│  │  ├── drawing_service.py   - 图纸业务逻辑                     │    │
│  │  ├── extraction_service.py - 提取业务逻辑                    │    │
│  │  ├── pricing_service.py   - 组价业务逻辑                     │    │
│  │  └── ledger_service.py    - 台账业务逻辑                     │    │
│  ├─────────────────────────────────────────────────────────────┤    │
│  │  Models (app/models/)                                       │    │
│  │  ├── database.py      - SQLAlchemy 数据模型                  │    │
│  │  └── schemas.py       - Pydantic 请求/响应模型 [待创建]       │    │
│  ├─────────────────────────────────────────────────────────────┤    │
│  │  Core (app/core/)                                           │    │
│  │  ├── config.py        - 配置管理                             │    │
│  │  └── database.py      - 数据库连接池                         │    │
│  └─────────────────────────────────────────────────────────────┘    │
└─────────────────────────────────────────────────────────────────────┘
                                ↓
┌─────────────────────────────────────────────────────────────────────┐
│                       数据层 (Data Layer)                            │
│  ┌─────────────────┐  ┌─────────────────┐  ┌─────────────────┐      │
│  │   PostgreSQL    │  │     Neo4j       │  │   MinIO/OSS     │      │
│  │  (关系型数据)   │  │  (图数据/知识图谱)│  │  (文件存储)     │      │
│  │                 │  │                 │  │                 │      │
│  │  - drawings     │  │  - 清单 - 定额   │  │  - PDF 图纸      │      │
│  │  - versions     │  │    匹配关系     │  │  - DWG 图纸      │      │
│  │  - extractions  │  │  - 定额关联     │  │  - 提取结果      │      │
│  │  - pricing      │  │  - 材料价格     │  │  - 导出文件      │      │
│  │  - ledger       │  │                 │  │                 │      │
│  │  - lineage      │  │                 │  │                 │      │
│  └─────────────────┘  └─────────────────┘  └─────────────────┘      │
└─────────────────────────────────────────────────────────────────────┘
                                ↓
┌─────────────────────────────────────────────────────────────────────┐
│                     外部服务层 (External Services)                   │
│  ┌─────────────────────┐  ┌─────────────────────┐                   │
│  │  extraction-api     │  │   kg-api            │                   │
│  │  (工程量提取服务)   │  │  (知识图谱服务)     │                   │
│  │                     │  │                     │                   │
│  │  - PDF 表格识别      │  │  - 清单→定额匹配    │                   │
│  │  - DWG 解析         │  │  - 定额查询         │                   │
│  │  - 数据格式化       │  │  - 价格信息查询     │                   │
│  └─────────────────────┘  └─────────────────────┘                   │
│                                                                     │
│  ┌─────────────────────┐                                            │
│  │   pricing-api       │                                            │
│  │   (组价计算服务)    │                                            │
│  │                     │                                            │
│  │  - 自动套价计算     │                                            │
│  │  - 费用汇总         │                                            │
│  │  - 报表生成         │                                            │
│  └─────────────────────┘                                            │
└─────────────────────────────────────────────────────────────────────┘
```

---

## 📁 完整目录结构

```
smart-cost-platform/
├── frontend/                          # 前端应用
│   ├── public/                        # 静态资源
│   ├── src/
│   │   ├── components/                # 可复用组件 [待开发]
│   │   │   ├── common/                # 通用组件
│   │   │   │   ├── DataTable.tsx      # 数据表格
│   │   │   │   ├── FileUpload.tsx     # 文件上传
│   │   │   │   └── VersionDiff.tsx    # 版本对比
│   │   │   └── layout/                # 布局组件
│   │   │       ├── Header.tsx
│   │   │       └── Sidebar.tsx
│   │   ├── pages/                     # 页面组件 ✅
│   │   │   ├── DrawingList.tsx        # 图纸列表 ✅
│   │   │   ├── DrawingDetail.tsx      # 图纸详情 ✅
│   │   │   ├── ExtractionResult.tsx   # 提取结果 ✅
│   │   │   ├── PricingResult.tsx      # 组价结果 ✅
│   │   │   └── LedgerView.tsx         # 数据台账 ✅
│   │   ├── services/                  # API 服务 ✅
│   │   │   └── api.ts                 # API 调用封装 ✅
│   │   ├── utils/                     # 工具函数 [待开发]
│   │   │   ├── format.ts              # 数据格式化
│   │   │   ├── validator.ts           # 数据验证
│   │   │   └── constants.ts           # 常量定义
│   │   ├── types/                     # TypeScript 类型 [待开发]
│   │   │   └── index.ts               # 类型定义
│   │   ├── App.tsx                    # 主应用 ✅
│   │   ├── main.tsx                   # 入口文件 ✅
│   │   └── index.css                  # 全局样式 ✅
│   ├── index.html                     # HTML 模板 ✅
│   ├── package.json                   # 依赖配置 ✅
│   ├── tsconfig.json                  # TS 配置 ✅
│   ├── tsconfig.node.json             # TS Node 配置 ✅
│   ├── vite.config.ts                 # Vite 配置 ✅
│   └── Dockerfile                     # Docker 配置 ✅
│
├── backend/                           # 后端应用
│   ├── app/
│   │   ├── api/                       # API 路由层 ✅
│   │   │   ├── drawings.py            # 图纸 API ✅
│   │   │   ├── extraction.py          # 提取 API ✅
│   │   │   ├── pricing.py             # 组价 API ✅
│   │   │   └── ledger.py              # 台账 API ✅
│   │   ├── services/                  # 业务逻辑层 [待开发]
│   │   │   ├── drawing_service.py     # 图纸业务
│   │   │   ├── extraction_service.py  # 提取业务
│   │   │   ├── pricing_service.py     # 组价业务
│   │   │   └── ledger_service.py      # 台账业务
│   │   ├── models/                    # 数据模型层 ✅
│   │   │   ├── database.py            # SQLAlchemy 模型 ✅
│   │   │   └── schemas.py             # Pydantic 模型 [待创建]
│   │   ├── core/                      # 核心配置 ✅
│   │   │   ├── config.py              # 配置管理 ✅
│   │   │   └── database.py            # 数据库连接 ✅
│   │   └── main.py                    # 应用入口 ✅
│   ├── tests/                         # 测试目录 [待开发]
│   │   ├── test_api/                  # API 测试
│   │   └── test_services/             # 服务测试
│   ├── requirements.txt               # Python 依赖 ✅
│   ├── Dockerfile                     # Docker 配置 ✅
│   └── init_db.py                     # 数据库初始化 ✅
│
├── services/                          # 微服务 (独立部署)
│   ├── extraction-api/                # 工程量提取服务
│   │   ├── app/                       # 服务代码 [待开发]
│   │   ├── requirements.txt           # 依赖 [待创建]
│   │   └── Dockerfile                 # Docker 配置 [待创建]
│   ├── pricing-api/                   # 组价计算服务
│   │   ├── app/                       # 服务代码 [待开发]
│   │   ├── requirements.txt           # 依赖 [待创建]
│   │   └── Dockerfile                 # Docker 配置 [待创建]
│   └── kg-api/                        # 知识图谱服务
│       ├── app/                       # 服务代码 [待开发]
│       ├── requirements.txt           # 依赖 [待创建]
│       └── Dockerfile                 # Docker 配置 [待创建]
│
├── storage/                           # 文件存储 [待初始化]
│   ├── drawings/                      # 图纸文件
│   ├── exports/                       # 导出文件
│   └── temp/                          # 临时文件
│
├── docs/                              # 文档
│   ├── API.md                         # API 文档 ✅
│   ├── ARCHITECTURE.md                # 架构文档 (本文件)
│   └── DEVELOPMENT.md                 # 开发指南 [待创建]
│
├── docker-compose.yml                 # Docker 编排 ✅
├── start.sh                           # 启动脚本 ✅
├── QUICKSTART.md                      # 快速开始 ✅
├── PROJECT_PROGRESS.md                # 项目进度 ✅
└── README.md                          # 项目说明 ✅
```

**图例**: ✅ 已完成 | [待开发] 待开发

---

## 🔌 模块职责与接口

### 1. 前端层 (Frontend)

| 模块 | 职责 | 依赖 |
|------|------|------|
| Pages | 页面渲染、用户交互 | Components, Services |
| Components | 可复用 UI 组件 | Ant Design, Utils |
| Services | API 调用封装 | Axios/Fetch |
| Utils | 数据转换、格式化 | - |
| Types | TypeScript 类型定义 | - |

### 2. 后端层 (Backend)

| 模块 | 职责 | 依赖 |
|------|------|------|
| API Routes | HTTP 请求处理、参数验证 | Services, Models |
| Services | 业务逻辑、数据加工 | Models, External APIs |
| Models | 数据模型、ORM 映射 | Database |
| Core | 配置、数据库连接 | - |

### 3. 数据层 (Data)

| 数据库 | 用途 | 主要表/节点 |
|--------|------|-------------|
| PostgreSQL | 关系型数据 | drawings, versions, extractions, pricing, ledger, lineage |
| Neo4j | 知识图谱 | 清单节点、定额节点、匹配关系、材料价格 |
| MinIO/OSS | 文件存储 | PDF、DWG、导出文件 |

### 4. 外部服务 (External Services)

| 服务 | 职责 | 接口方式 |
|------|------|----------|
| extraction-api | PDF/DWG表格识别与提取 | REST API |
| pricing-api | 自动套价计算、费用汇总 | REST API |
| kg-api | 清单→定额智能匹配 | REST API + Neo4j |

---

## 🔄 核心业务流程

### 流程 1: 图纸上传与版本管理

```
用户上传图纸
    ↓
后端接收文件 → 存储到 MinIO/OSS
    ↓
创建 Drawing 记录 (PostgreSQL)
    ↓
生成 DrawingVersion (版本 1)
    ↓
返回图纸 ID 和访问 URL
```

### 流程 2: 工程量提取

```
用户选择图纸 → 发起提取请求
    ↓
后端调用 extraction-api
    ↓
extraction-api 解析 PDF/DWG
    ↓
提取表格数据 → 格式化
    ↓
存储到 QuantityExtraction 表
    ↓
返回提取结果 (前端展示)
```

### 流程 3: 智能组价

```
用户选择提取结果 → 发起组价请求
    ↓
后端调用 kg-api (清单→定额匹配)
    ↓
kg-api 查询 Neo4j → 返回匹配结果
    ↓
后端调用 pricing-api (套价计算)
    ↓
pricing-api 计算费用 → 返回组价结果
    ↓
存储到 PricingResult 表
    ↓
返回组价结果 (前端展示)
```

### 流程 4: 数据台账生成

```
用户选择项目/图纸 → 生成台账请求
    ↓
后端查询相关数据 (提取结果 + 组价结果)
    ↓
构建 DataLineage (血缘追踪)
    ↓
生成 LedgerEntry 记录
    ↓
导出 CSV/Excel 文件
    ↓
返回下载链接
```

### 流程 5: 版本对比

```
用户选择两个版本 → 对比请求
    ↓
后端查询两个版本的提取结果
    ↓
对比算法计算差异 (新增/修改/删除)
    ↓
返回差异数据 (前端高亮展示)
    ↓
可选：生成对比报告
```

---

## 📐 数据模型设计

### PostgreSQL 表结构

```sql
-- 图纸主表
CREATE TABLE drawings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(255) NOT NULL,
    file_path VARCHAR(500) NOT NULL,
    file_type VARCHAR(50),  -- PDF, DWG
    file_size BIGINT,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

-- 图纸版本表
CREATE TABLE drawing_versions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    drawing_id UUID REFERENCES drawings(id),
    version INTEGER NOT NULL,
    file_path VARCHAR(500),
    change_description TEXT,
    created_at TIMESTAMP DEFAULT NOW()
);

-- 工程量提取表
CREATE TABLE quantity_extractions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    drawing_version_id UUID REFERENCES drawing_versions(id),
    item_code VARCHAR(50),      -- 清单编码
    item_name VARCHAR(255),     -- 清单名称
    quantity DECIMAL(18,3),     -- 工程量
    unit VARCHAR(50),           -- 单位
    extraction_data JSONB,      -- 原始提取数据
    created_at TIMESTAMP DEFAULT NOW()
);

-- 组价结果表
CREATE TABLE pricing_results (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    extraction_id UUID REFERENCES quantity_extractions(id),
    quota_code VARCHAR(50),     -- 定额编码
    quota_name VARCHAR(255),    -- 定额名称
    unit_price DECIMAL(18,2),   -- 单价
    total_price DECIMAL(18,2),  -- 合价
    pricing_data JSONB,         -- 组价明细
    created_at TIMESTAMP DEFAULT NOW()
);

-- 数据台账表
CREATE TABLE ledger_entries (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    project_id UUID,
    drawing_id UUID REFERENCES drawings(id),
    stage VARCHAR(50),          -- 阶段：初步设计/施工图等
    entry_data JSONB,           -- 台账数据
    created_at TIMESTAMP DEFAULT NOW()
);

-- 数据血缘表
CREATE TABLE data_lineage (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    target_id UUID,             -- 目标数据 ID
    target_type VARCHAR(50),    -- 目标类型：extraction/pricing/ledger
    source_ids UUID[],          -- 来源数据 ID 列表
    source_types VARCHAR(50)[], -- 来源类型列表
    operation VARCHAR(100),     -- 操作描述
    created_at TIMESTAMP DEFAULT NOW()
);
```

### Neo4j 图模型

```cypher
// 清单节点
(:BillItem {
    code: "202-1-1",
    name: "路基土方开挖",
    unit: "m³",
    description: "..."
})

// 定额节点
(:Quota {
    code: "JTG/T 3832-2018-1-1-1",
    name: "机械开挖土方",
    unit: "1000m³",
    base_price: 12500.00,
    province: "江苏"
})

// 匹配关系
(:BillItem)-[:MATCHES {confidence: 0.95, rules: [...]}]->(:Quota)

// 材料价格节点
(:MaterialPrice {
    name: "人工",
    unit: "工日",
    price: 150.00,
    date: "2026-03",
    province: "江苏"
})

// 定额关联材料
(:Quota)-[:USES {quantity: 45.2}]->(:MaterialPrice)
```

---

## 🔐 安全与权限 (待实现)

- JWT Token 认证
- 用户角色管理 (管理员/普通用户/访客)
- 文件访问权限控制
- API 速率限制
- 操作日志审计

---

## 🚀 部署架构

```
┌─────────────────────────────────────────────────────────┐
│                    Docker Compose                        │
│                                                          │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐  │
│  │   Frontend   │  │   Backend    │  │  PostgreSQL  │  │
│  │   :3000      │  │   :8000      │  │   :5432      │  │
│  └──────────────┘  └──────────────┘  └──────────────┘  │
│                                                          │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐  │
│  │    Neo4j     │  │    MinIO     │  │  Extraction  │  │
│  │   :7474      │  │   :9000      │  │    :8001     │  │
│  └──────────────┘  └──────────────┘  └──────────────┘  │
│                                                          │
│  ┌──────────────┐  ┌──────────────┐                     │
│  │   Pricing    │  │     KG       │                     │
│  │   :8002      │  │   :8003      │                     │
│  └──────────────┘  └──────────────┘                     │
└─────────────────────────────────────────────────────────┘
```

---

## 📝 开发规范

### 代码规范
- 前端：ESLint + Prettier
- 后端：Black + isort + Flake8
- 提交信息：Conventional Commits

### 分支策略
- `main` - 主分支 (生产)
- `develop` - 开发分支
- `feature/*` - 功能分支
- `bugfix/*` - 修复分支

### 测试策略
- 单元测试覆盖率 > 80%
- API 集成测试
- E2E 测试 (关键流程)

---

## 📊 变更管理

**任何架构级别的修改，必须：**
1. 在本文件中说明变更内容
2. 更新 `PROJECT_PROGRESS.md` 中的进度状态
3. 如有必要，更新 `docs/API.md`

**变更记录:**
| 日期 | 变更内容 | 影响模块 |
|------|----------|----------|
| 2026-03-14 | 初始版本创建 | 全部 |

---

**本文件是项目的"唯一真相源"，所有开发工作应以此为准。**
