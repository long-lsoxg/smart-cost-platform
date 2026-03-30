# 智能造价编制平台 (Smart Cost Platform)

## 📋 项目概述

全过程智能造价编制平台，实现从图纸上传到造价台账形成的全流程自动化。

## 🏗️ 核心功能

1. **图纸管理** - 文件上传、版本管理、表格智能提取
2. **工程量提取** - 按格式要求提取数据、API 调用
3. **智能组价** - 清单→定额智能匹配、组价数据形成
4. **版本对比** - 图纸更新版本对比、数据溯源
5. **数据台账** - 结构化存储、分阶段下载、血缘溯源

## 📁 项目结构

完整架构请查看 [`ARCHITECTURE.md`](./ARCHITECTURE.md)

```
smart-cost-platform/
├── frontend/                    # React + TypeScript 前端
│   ├── src/
│   │   ├── components/          # 可复用组件
│   │   ├── pages/               # 页面组件 ✅
│   │   ├── services/            # API 调用 ✅
│   │   ├── utils/               # 工具函数
│   │   └── types/               # TypeScript 类型
│   └── package.json
├── backend/                     # FastAPI 后端
│   ├── app/
│   │   ├── api/                 # API 路由 ✅
│   │   ├── models/              # 数据模型 ✅
│   │   ├── services/            # 业务逻辑
│   │   └── core/                # 核心配置 ✅
│   ├── tests/                   # 测试目录
│   └── requirements.txt
├── services/                    # 微服务 (独立部署)
│   ├── extraction-api/          # 工程量提取服务
│   ├── pricing-api/             # 组价服务
│   └── kg-api/                  # 知识图谱服务
├── storage/                     # 文件存储
│   ├── drawings/                # 图纸文件
│   ├── exports/                 # 导出文件
│   └── temp/                    # 临时文件
└── docs/                        # 文档
    ├── API.md                   # API 文档 ✅
    └── ARCHITECTURE.md          # 架构文档 ✅
```

**图例**: ✅ 已完成

## 🚀 快速开始

### 后端启动
```bash
cd backend
pip install -r requirements.txt
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

### 前端启动
```bash
cd frontend
npm install
npm run dev
```

## 🔗 相关项目

- **公路造价知识图谱**: `/home/admin/.openclaw/workspace/highway-cost-kg/`

## 📝 开发日志

- 2026-03-14: 项目启动，搭建基础框架
