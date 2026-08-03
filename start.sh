#!/bin/sh
set -e

echo "🏢 高层住宅智慧消防监测系统"
echo "=============================="

# 启动后端
echo "📡 启动后端API服务..."
cd /app/backend
node dist/index.js &
BACKEND_PID=$!

# 启动Nginx
echo "🌐 启动Nginx前端服务..."
nginx -g 'daemon off;' &
NGINX_PID=$!

echo "✅ 系统启动完成"
echo "   前端: http://localhost"
echo "   后端: http://localhost:3000"
echo ""

# 等待任意进程退出
wait -n $BACKEND_PID $NGINX_PID
