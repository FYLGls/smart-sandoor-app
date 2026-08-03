@echo off
chcp 65001 >nul
echo ========================================
echo   🏢 高层住宅智慧消防监测系统
echo   一键启动开发环境
echo ========================================
echo.

echo 📡 启动后端API服务 (port 3000)...
start "FireSafety-Backend" cmd /c "cd /d %~dp0backend && node dist/index.js"

echo ⏳ 等待后端启动...
timeout /t 3 /nobreak >nul

echo 🌐 启动前端开发服务器 (port 5173)...
start "FireSafety-Frontend" cmd /c "cd /d %~dp0 && npm run dev"

echo.
echo ========================================
echo   ✅ 启动完成!
echo.
echo   前端: http://localhost:5173
echo   后端: http://localhost:3000/api/health
echo   WebSocket: ws://localhost:3000/ws
echo.
echo   演示账号:
echo   👤 居民: resident / 123456
echo   🏢 物业: property / 123456
echo   🛡️ 管理: admin / 123456
echo ========================================
echo.
pause
