#!/bin/bash

# 智能造价编制平台 - 快速启动脚本

echo "🐣 智能造价编制平台 - 启动中..."

# 检查 Docker
if ! command -v docker &> /dev/null; then
    echo "❌ 未检测到 Docker，请先安装 Docker"
    exit 1
fi

if ! command -v docker-compose &> /dev/null; then
    echo "❌ 未检测到 docker-compose，请先安装"
    exit 1
fi

# 创建必要目录
mkdir -p storage

# 启动服务
echo "📦 启动 Docker 服务..."
docker-compose up -d

# 等待服务启动
echo "⏳ 等待服务启动..."
sleep 10

# 初始化数据库
echo "🗄️ 初始化数据库..."
docker-compose exec -T backend python init_db.py

echo ""
echo "✅ 平台启动成功！"
echo ""
echo "📍 访问地址:"
echo "   前端：http://localhost:3000"
echo "   后端 API: http://localhost:8000"
echo "   API 文档：http://localhost:8000/docs"
echo "   Neo4j: http://localhost:7474"
echo ""
echo "📋 常用命令:"
echo "   查看日志：docker-compose logs -f"
echo "   停止服务：docker-compose down"
echo "   重启服务：docker-compose restart"
echo ""
