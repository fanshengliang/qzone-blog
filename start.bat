@echo off
echo 🚀 启动 QQ 空间风格博客...
echo.

REM 启动后端
start "后端服务器" cmd /k "cd backend && npm start"
timeout /t 2 /nobreak >nul

REM 启动前端
start "前端开发服务器" cmd /k "cd frontend && npm run dev"

echo.
echo ✅ 服务启动完成！
echo.
echo 📱 前台：http://localhost:5173
echo 🔐 后台：http://localhost:5173/admin
echo 🔑 默认密码：admin123
echo.
pause
