# 快速启动指南 🚀

## 方式一：Docker 一键启动（推荐）

### 前置要求
- Docker 20+
- Docker Compose 2.0+

### 启动步骤

```bash
# 1. 进入项目目录
cd /home/admin/.openclaw/workspace/smart-cost-platform

# 2. 执行启动脚本
./start.sh
```

### 访问地址
- 🌐 前端：http://localhost:3000
- 🔌 API: http://localhost:8000
- 📖 API 文档：http://localhost:8000/docs
- 🕸️ Neo4j: http://localhost:7474

### 常用命令

```bash
# 查看日志
docker-compose logs -f

# 查看后端日志
docker-compose logs backend

# 停止服务
docker-compose down

# 重启服务
docker-compose restart

# 重新初始化数据库
docker-compose exec backend python init_db.py
```

---

## 方式二：本地开发环境

### 1. 启动数据库

```bash
# PostgreSQL
docker run -d --name smart-cost-db \
  -e POSTGRES_USER=postgres \
  -e POSTGRES_PASSWORD=postgres \
  -e POSTGRES_DB=smart_cost \
  -p 5432:5432 \
  postgres:15-alpine

# Neo4j
docker run -d --name smart-cost-neo4j \
  -e NEO4J_AUTH=neo4j/password \
  -p 7474:7474 -p 7687:7687 \
  neo4j:5.15
```

### 2. 启动后端

```bash
cd backend

# 创建虚拟环境
python -m venv venv
source venv/bin/activate  # Windows: venv\Scripts\activate

# 安装依赖
pip install -r requirements.txt

# 初始化数据库
python init_db.py

# 启动服务
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

### 3. 启动前端

```bash
cd frontend

# 安装依赖
npm install

# 启动开发服务器
npm run dev
```

---

## 测试流程

### 1. 上传图纸
1. 访问 http://localhost:3000
2. 点击"上传图纸"
3. 选择 PDF/DWG 文件
4. 输入图纸名称
5. 确认上传

### 2. 工程量提取
1. 进入图纸详情页
2. 点击"工程量提取"
3. 等待提取完成
4. 查看提取结果

### 3. 智能组价
1. 在提取结果页点击"启动智能组价"
2. 等待组价完成
3. 查看组价明细

### 4. 生成台账
1. 在组价结果页点击"生成数据台账"
2. 查看台账数据
3. 支持下载 CSV/JSON

---

## 故障排查

### 后端启动失败
```bash
# 检查数据库连接
docker-compose exec backend python -c "from app.core.database import engine; print(engine.connect())"

# 查看后端日志
docker-compose logs backend
```

### 前端无法访问
```bash
# 检查前端容器
docker-compose ps frontend

# 查看前端日志
docker-compose logs frontend
```

### 数据库连接问题
```bash
# 重启数据库
docker-compose restart postgres

# 重置数据库（谨慎使用！）
docker-compose down -v
docker-compose up -d postgres
docker-compose exec backend python init_db.py
```

---

## 项目结构速览

```
smart-cost-platform/
├── backend/              # FastAPI 后端
│   ├── app/
│   │   ├── api/         # API 路由
│   │   ├── models/      # 数据模型
│   │   └── core/        # 核心配置
│   └── requirements.txt
├── frontend/            # React 前端
│   └── src/
│       ├── pages/       # 页面组件
│       └── services/    # API 调用
├── docs/                # 文档
├── storage/             # 文件存储
├── docker-compose.yml   # Docker 配置
└── start.sh            # 启动脚本
```

---

## 🆘 需要帮助？

- 📖 查看完整文档：`/docs/API.md`
- 📊 查看项目进度：`PROJECT_PROGRESS.md`
- 🔍 API 测试：http://localhost:8000/docs

---

**祝使用愉快！** 🐣
