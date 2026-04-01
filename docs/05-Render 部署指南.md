# 🚀 Render 部署指南

**部署日期：** 2026-04-01  
**部署目标：** 后端部署到 Render（免费版）

---

## ✅ 已完成配置

| 文件 | 状态 | 说明 |
|------|------|------|
| `backend/render.yaml` | ✅ 已创建 | Render 服务配置 |
| `backend/database-pg.js` | ✅ 已创建 | PostgreSQL 数据库适配 |
| `backend/server.js` | ✅ 已修改 | 支持 PostgreSQL/SQLite 自动切换 |
| `backend/package.json` | ✅ 已添加 | pg 依赖 |
| `backend/.env.example` | ✅ 已更新 | 环境变量示例 |

---

## 📋 Render 免费额度

| 项目 | 免费额度 | 说明 |
|------|----------|------|
| **Web Service** | 750 小时/月 | 约 1 个月连续运行 |
| **PostgreSQL** | 免费 1GB | 数据库存储 |
| **自动休眠** | 15 分钟无请求 | 首次访问需等待 20-30 秒唤醒 |

---

## 🔧 部署步骤

### 第 1 步：推送到 GitHub

```bash
cd C:\Users\cpadmin\.openclaw\workspace-coding\qzone-blog
git add .
git commit -m "feat: 准备 Render 部署配置"
git push origin main
```

---

### 第 2 步：创建 Render 服务

1. 访问 https://render.com
2. 注册/登录账户（支持 GitHub 登录）
3. 点击 **"New +"** → **"Web Service"**

---

### 第 3 步：连接 GitHub 仓库

1. 选择 **"Connect a repository"**
2. 选择 `qzone-blog` 仓库
3. 配置如下：

| 配置项 | 值 |
|--------|-----|
| **Name** | qzone-blog-backend |
| **Region** | Oregon (俄勒冈) |
| **Branch** | main |
| **Root Directory** | backend |
| **Runtime** | Node |
| **Build Command** | `npm install` |
| **Start Command** | `node server.js` |
| **Instance Type** | Free |

---

### 第 4 步：配置环境变量

点击 **"Advanced"** → **"Add Environment Variable"**：

| Key | Value |
|-----|-------|
| `NODE_ENV` | `production` |
| `PORT` | `10000` |
| `CORS_ORIGIN` | `https://qzone-blog-frontend.vercel.app` |

---

### 第 5 步：添加 PostgreSQL 数据库

1. 返回 Render 控制台
2. 点击 **"New +"** → **"PostgreSQL"**
3. 配置如下：

| 配置项 | 值 |
|--------|-----|
| **Name** | qzone-blog-db |
| **Region** | Oregon (与 Web Service 一致) |
| **Database Name** | qzone_blog |
| **Plan** | Free |

4. 创建后，复制 **Internal Database URL**

---

### 第 6 步：配置数据库连接

1. 返回 Web Service 配置
2. 添加环境变量：

| Key | Value |
|-----|-------|
| `DATABASE_URL` | (粘贴 PostgreSQL URL) |

---

### 第 7 步：部署并验证

1. 点击 **"Create Web Service"**
2. 等待构建完成（约 2-5 分钟）
3. 获取服务 URL（如：`https://qzone-blog-backend.onrender.com`）

**验证 API：**
```
https://qzone-blog-backend.onrender.com/api/articles
```

---

### 第 8 步：更新前端 API 地址

1. 访问 Vercel 控制台：https://vercel.com/fanshengliangs-projects/qzone-blog-frontend
2. 点击 **"Settings"** → **"Environment Variables"**
3. 添加/修改环境变量：

| Key | Value |
|-----|-------|
| `VITE_API_URL` | `https://qzone-blog-backend.onrender.com` |

4. 重新部署前端（Redeploy）

---

## ⚠️ 注意事项

### 自动休眠问题
- Render 免费版 15 分钟无请求会自动休眠
- 首次访问需等待 20-30 秒唤醒
- **解决方案：** 使用 UptimeRobot 免费监控（每 14 分钟访问一次）

### 数据库迁移
- SQLite 需改为 PostgreSQL
- 已提供 PostgreSQL 适配代码
- 首次部署自动创建表

### 域名
- Render 提供免费域名：`xxx.onrender.com`
- 可绑定自定义域名（付费功能）

---

## 📞 支持资源

- Render 文档：https://render.com/docs
- 社区论坛：https://community.render.com
- 状态页面：https://status.render.com

---

**部署完成后，前后端即可正常通信！** 🎉
