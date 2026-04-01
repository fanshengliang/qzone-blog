# QQ 空间风格博客（带 BGM）

一款怀旧风格的个人博客系统，复刻经典 QQ 空间的视觉风格和交互体验，支持每篇文章独立背景音乐（BGM）。

## 🎵 功能特性

### P0 功能（已完成）

- ✅ **F-01 前台文章列表** - 展示所有文章（标题 + 摘要 + 发布时间）
- ✅ **F-02 文章详情页** - 文章正文 + BGM 播放器
- ✅ **F-03 BGM 播放器** - 音频上传、播放、暂停、音量控制
- ✅ **F-04 后台登录** - 简单密码验证
- ✅ **F-05 后台文章管理** - 新增/编辑/删除文章
- ✅ **F-06 BGM 上传** - 后台上传音频文件

## 🛠️ 技术栈

- **前端：** Vue 3 + Vite + Tailwind CSS + Vue Router
- **后端：** Node.js + Express
- **数据库：** SQLite (better-sqlite3)
- **文件上传：** Multer
- **认证：** JWT (jsonwebtoken)

## 📦 安装和运行

### 1. 安装依赖

```bash
# 后端依赖
cd backend
npm install

# 前端依赖
cd ../frontend
npm install
```

### 2. 启动服务

```bash
# 终端 1 - 启动后端（端口 3000）
cd backend
npm start

# 终端 2 - 启动前端（端口 5173）
cd frontend
npm run dev
```

### 3. 访问应用

- **前台：** http://localhost:5173
- **后台：** http://localhost:5173/admin
- **默认密码：** admin123

## 📁 项目结构

```
qzone-blog/
├── backend/
│   ├── server.js          # Express 服务器
│   ├── database.js        # SQLite 数据库操作
│   ├── test.js            # 后端测试
│   ├── data/              # 数据库文件
│   └── uploads/           # 上传的 BGM 文件
├── frontend/
│   ├── src/
│   │   ├── views/         # 页面组件
│   │   ├── components/    # 可复用组件
│   │   ├── utils/         # 工具函数
│   │   └── router/        # 路由配置
│   ├── index.html
│   └── test.js            # 前端测试
├── PRD.md                 # 产品需求文档
└── docs/                  # 设计文档
```

## 🔌 API 接口

### 认证
- `POST /api/login` - 登录

### 文章
- `GET /api/articles` - 获取文章列表
- `GET /api/articles/:id` - 获取文章详情
- `POST /api/articles` - 创建文章（需登录）
- `PUT /api/articles/:id` - 更新文章（需登录）
- `DELETE /api/articles/:id` - 删除文章（需登录）

### BGM
- `GET /api/bgm` - 获取 BGM 文件列表
- `POST /api/upload/bgm` - 上传 BGM 文件（需登录）

## 🧪 运行测试

```bash
# 后端测试
cd backend
npm test

# 前端测试
cd frontend
node test.js
```

## 🎨 设计特点

- **QQ 空间经典蓝色渐变** - 顶部 Banner 使用经典蓝
- **卡片式布局** - 文章列表采用圆角卡片
- **悬停效果** - 卡片悬停时有阴影和位移
- **固定播放器** - BGM 播放器固定在页面底部
- **响应式设计** - 适配不同屏幕尺寸

## 📝 使用说明

### 发布文章

1. 访问 `/admin` 登录后台
2. 点击"+ 新建文章"
3. 填写标题和内容
4. 可选：上传或选择 BGM
5. 点击"保存"

### 上传 BGM

- 支持格式：MP3 / WAV / OGG
- 文件大小：≤ 10MB
- 可在文章编辑页直接上传

## 🔐 安全说明

- 默认密码为 `admin123`，建议修改
- 生产环境请启用 HTTPS
- JWT Token 有效期 24 小时

## 📄 许可证

ISC

---

**开发完成时间：** 2026-04-01  
**开发者：** 小樱 🌸
