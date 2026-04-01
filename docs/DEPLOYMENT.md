# QQ 空间博客部署指南

## 部署架构

```
┌─────────────────────────────────────────────────────────────┐
│                      用户浏览器                              │
└─────────────────────────────────────────────────────────────┘
                            │
                            ▼
┌─────────────────────────────────────────────────────────────┐
│              Vercel (前端 CDN + 静态托管)                    │
│              https://qzone-blog-frontend.vercel.app         │
└─────────────────────────────────────────────────────────────┘
                            │
                            │ API 请求
                            ▼
┌─────────────────────────────────────────────────────────────┐
│           Railway (后端 Node.js + SQLite 数据库)             │
│           https://qzone-blog-backend.up.railway.app         │
└─────────────────────────────────────────────────────────────┘
```

## 前置要求

### 1. 账号准备
- [ ] Vercel 账号（已注册）
- [ ] Railway 账号（已注册）
- [ ] GitHub 账号（已注册）

### 2. 环境变量准备

#### 前端环境变量
| 变量名 | 说明 | 示例值 |
|--------|------|--------|
| `VITE_API_BASE` | 后端 API 地址 | `https://qzone-blog-backend.up.railway.app/api` |

#### 后端环境变量
| 变量名 | 说明 | 生成方法 |
|--------|------|----------|
| `JWT_SECRET` | JWT 密钥（生产环境必须使用强随机密钥） | `node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"` |
| `ADMIN_PASSWORD` | 管理员密码（生产环境必须使用强密码） | 自定义强密码 |
| `FRONTEND_URL` | 前端 URL | `https://qzone-blog-frontend.vercel.app` |
| `PORT` | 服务器端口 | Railway 自动设置 |
| `NODE_ENV` | 环境 | `production` |

---

## 前端部署（Vercel）

### 方法一：Vercel CLI（推荐）

```bash
# 1. 安装 Vercel CLI
npm install -g vercel

# 2. 登录 Vercel
vercel login

# 3. 进入前端目录
cd frontend

# 4. 部署到预览环境
vercel

# 5. 部署到生产环境
vercel --prod
```

### 方法二：Vercel Dashboard

1. 访问 https://vercel.com/new
2. 导入 GitHub 仓库
3. 设置 Root Directory 为 `frontend`
4. 配置构建设置：
   - Build Command: `npm run build`
   - Output Directory: `dist`
   - Install Command: `npm install`
5. 添加环境变量
6. 点击 Deploy

### 方法三：GitHub Actions（自动部署）

1. 在 Vercel Dashboard 获取：
   - `VERCEL_TOKEN`
   - `VERCEL_ORG_ID`
   - `VERCEL_PROJECT_ID`

2. 在 GitHub 仓库 Settings → Secrets and variables → Actions 中添加上述变量

3. 推送到 master 分支自动触发部署

---

## 后端部署（Railway）

### 方法一：Railway CLI

```bash
# 1. 安装 Railway CLI
npm install -g @railway/cli

# 2. 登录 Railway
railway login

# 3. 初始化项目
railway init

# 4. 创建生产环境
railway environment add production

# 5. 设置环境变量
railway variables set JWT_SECRET=your-secret-key
railway variables set ADMIN_PASSWORD=your-password
railway variables set FRONTEND_URL=https://qzone-blog-frontend.vercel.app
railway variables set NODE_ENV=production

# 6. 部署
railway up
```

### 方法二：Railway Dashboard

1. 访问 https://railway.app/new
2. 选择 "Deploy from GitHub repo"
3. 选择仓库
4. 设置 Root Directory 为 `backend`
5. 在 Variables 标签页添加环境变量
6. 点击 Deploy

### 方法三：GitHub Actions（自动部署）

1. 在 Railway Dashboard 获取 `RAILWAY_TOKEN`

2. 在 GitHub 仓库 Settings → Secrets and variables → Actions 中添加：
   - `RAILWAY_TOKEN`
   - `RAILWAY_SERVICE_ID`（可选）

3. 推送到 master 分支自动触发部署

---

## 数据库配置

### SQLite（开发/小规模生产）

Railway 会自动持久化 SQLite 数据库文件。确保：

1. 数据库文件路径配置正确（默认：`backend/data/blog.db`）
2. Railway 项目启用了持久化存储（Persistent Disk）

### PostgreSQL（推荐用于大规模生产）

如需升级到 PostgreSQL：

1. 在 Railway 创建 PostgreSQL 服务
2. 获取数据库连接字符串
3. 修改 `backend/database.js` 使用 `pg` 替代 `better-sqlite3`
4. 设置 `DATABASE_URL` 环境变量

---

## 自定义域名

### Vercel 前端

1. 访问 Vercel Dashboard → 项目 → Settings → Domains
2. 添加自定义域名
3. 按指引配置 DNS 记录

### Railway 后端

1. 访问 Railway Dashboard → 项目 → Settings → Domains
2. 添加自定义域名
3. 配置 CNAME 记录

---

## CI/CD 流程

```
┌──────────────┐     ┌──────────────┐     ┌──────────────┐
│   Git Push   │ ──► │  GitHub CI   │ ──► │   Deploy     │
│   to master  │     │   (Tests)    │     │  (Vercel/    │
└──────────────┘     └──────────────┘     │   Railway)   │
                                           └──────────────┘
```

### 自动部署触发条件

| 文件变更 | 触发部署 |
|----------|----------|
| `frontend/**` | 前端部署到 Vercel |
| `backend/**` | 后端部署到 Railway |
| `.github/workflows/**` | CI/CD 流程更新 |

---

## 监控与日志

### Vercel

- 访问日志：Vercel Dashboard → Analytics
- 函数日志：Vercel Dashboard → Deployments → View Logs

### Railway

- 实时日志：Railway Dashboard → Deployments → View Logs
- 环境变量：Railway Dashboard → Variables

---

## 故障排查

### 前端构建失败

1. 检查 TypeScript 错误
2. 确认所有依赖已安装
3. 查看 Vercel 构建日志

### 后端启动失败

1. 检查环境变量是否配置完整
2. 确认端口配置正确
3. 查看 Railway 日志

### API 请求失败

1. 检查 CORS 配置
2. 确认 API 地址正确
3. 查看浏览器控制台错误

---

## 安全建议

1. **生产环境密钥**
   - 使用强随机 JWT_SECRET（至少 64 字符）
   - 使用强管理员密码（至少 12 字符，包含大小写、数字、特殊字符）

2. **HTTPS**
   - Vercel 和 Railway 默认启用 HTTPS
   - 确保前端 API 地址使用 https://

3. **环境变量**
   - 永远不要将 .env 文件提交到 Git
   - 使用 .env.example 作为模板

4. **数据库备份**
   - 定期备份 SQLite 数据库文件
   - 考虑使用 Railway 的自动备份功能

---

## 成本估算

| 服务 | 免费额度 | 预计成本 |
|------|----------|----------|
| Vercel | 100GB 带宽/月 | $0（个人项目免费） |
| Railway | $5 额度/月 | $0-5（取决于使用量） |
| GitHub Actions | 2000 分钟/月 | $0（开源项目免费） |

---

## 部署检查清单

### 部署前

- [ ] 所有测试通过
- [ ] 代码审查完成
- [ ] 环境变量准备就绪
- [ ] 数据库备份（如有）

### 部署后

- [ ] 前端页面可访问
- [ ] 后端 API 可访问
- [ ] 文章列表功能正常
- [ ] 文章详情功能正常
- [ ] BGM 播放器正常
- [ ] 移动端响应式正常
- [ ] HTTPS 已启用

---

**最后更新：** 2026-04-01  
**维护者：** DevOps Team 🌸
