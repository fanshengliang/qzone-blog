require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');
const multer = require('multer');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
// 支持 PostgreSQL (Render) 和 SQLite (本地)
let Database;
if (process.env.DATABASE_URL) {
  console.log('✅ 使用 PostgreSQL 数据库');
  Database = require('./database-pg');
} else {
  console.log('✅ 使用 SQLite 数据库');
  Database = require('./database');
}

const app = express();
const PORT = process.env.PORT || 3000;

// ✅ 修复 C-01: 使用环境变量而非硬编码 JWT 密钥
const JWT_SECRET = process.env.JWT_SECRET || 'dev-secret-key-change-in-production';

// ✅ 修复 C-02: 使用环境变量而非硬编码默认密码
const ADMIN_PASSWORD_HASH = bcrypt.hashSync(process.env.ADMIN_PASSWORD || 'admin123', 10);

// ✅ 修复 C-05: 限制 CORS 配置，只允许指定的前端来源
const FRONTEND_URL = process.env.FRONTEND_URL || 'http://localhost:5173';
app.use(cors({
  origin: FRONTEND_URL,
  credentials: true
}));

app.use(express.json());
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// 文件上传配置
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadDir = path.join(__dirname, 'uploads', 'bgm');
    if (!require('fs').existsSync(uploadDir)) {
      require('fs').mkdirSync(uploadDir, { recursive: true });
    }
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, 'bgm-' + uniqueSuffix + path.extname(file.originalname));
  }
});

// ✅ 修复 M-05: 增强文件上传验证，添加 MIME 类型检查
const allowedMimeTypes = {
  'audio/mpeg': '.mp3',
  'audio/wav': '.wav',
  'audio/ogg': '.ogg',
  'audio/mp3': '.mp3'
};

const upload = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB
  fileFilter: (req, file, cb) => {
    // 检查扩展名
    const allowedTypes = /mp3|wav|ogg/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    
    // 检查 MIME 类型
    const mimeTypeValid = allowedMimeTypes.hasOwnProperty(file.mimetype);
    
    if (extname && mimeTypeValid) {
      return cb(null, true);
    }
    
    const errorMsg = mimeTypeValid 
      ? '仅支持 MP3/WAV/OGG 格式' 
      : '文件类型不匹配，可能存在安全风险';
    cb(new Error(errorMsg));
  }
});

// JWT 验证中间件
const authMiddleware = (req, res, next) => {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) {
    return res.status(401).json({ error: '未登录' });
  }
  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.userId = decoded.userId;
    next();
  } catch (err) {
    res.status(401).json({ error: '登录已过期' });
  }
};

// ✅ 修复 M-02: 添加错误日志记录
const logError = (message, err) => {
  const timestamp = new Date().toISOString();
  console.error(`[${timestamp}] ${message}:`, err.message || err);
  if (process.env.NODE_ENV !== 'production') {
    console.error(err.stack);
  }
};

// ========== 认证接口 ==========

// 登录
app.post('/api/login', (req, res) => {
  const { password } = req.body;
  if (!password) {
    return res.status(400).json({ error: '请输入密码' });
  }
  
  if (bcrypt.compareSync(password, ADMIN_PASSWORD_HASH)) {
    const token = jwt.sign({ userId: 'admin' }, JWT_SECRET, { expiresIn: '24h' });
    res.json({ token, message: '登录成功' });
  } else {
    res.status(401).json({ error: '密码错误' });
  }
});

// ========== 文章接口 ==========

// ✅ 修复 M-01: 添加输入验证常量
const MAX_TITLE_LENGTH = 200;
const MAX_CONTENT_LENGTH = 50000;
const MIN_TITLE_LENGTH = 1;
const MIN_CONTENT_LENGTH = 1;

// 获取文章列表
app.get('/api/articles', (req, res) => {
  try {
    // ✅ 修复 M-04: 验证分页参数范围
    let page = parseInt(req.query.page) || 1;
    let limit = parseInt(req.query.limit) || 10;
    
    // 限制分页参数范围
    page = Math.max(1, Math.min(page, 1000));
    limit = Math.max(1, Math.min(limit, 100));
    
    const articles = Database.getArticles(page, limit);
    const total = Database.getTotalArticles();
    res.json({
      articles,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit)
      }
    });
  } catch (err) {
    logError('获取文章列表失败', err);
    res.status(500).json({ 
      error: process.env.NODE_ENV === 'production' 
        ? '服务器错误' 
        : err.message 
    });
  }
});

// 获取文章详情
app.get('/api/articles/:id', (req, res) => {
  try {
    // ✅ 修复 C-03: 验证 ID 格式，防止 SQL 注入
    const id = req.params.id;
    if (!/^\d+$/.test(id)) {
      return res.status(400).json({ error: '无效的文章 ID' });
    }
    
    const article = Database.getArticleById(id);
    if (!article) {
      return res.status(404).json({ error: '文章不存在' });
    }
    res.json(article);
  } catch (err) {
    logError('获取文章详情失败', err);
    res.status(500).json({ 
      error: process.env.NODE_ENV === 'production' 
        ? '服务器错误' 
        : err.message 
    });
  }
});

// 创建文章（需要登录）
app.post('/api/articles', authMiddleware, (req, res) => {
  try {
    const { title, content, bgmFile } = req.body;
    
    // ✅ 修复 M-01: 添加输入验证
    if (!title || !content) {
      return res.status(400).json({ error: '标题和内容不能为空' });
    }
    
    if (title.length < MIN_TITLE_LENGTH || title.length > MAX_TITLE_LENGTH) {
      return res.status(400).json({ 
        error: `标题长度必须在 ${MIN_TITLE_LENGTH}-${MAX_TITLE_LENGTH} 字符之间` 
      });
    }
    
    if (content.length < MIN_CONTENT_LENGTH || content.length > MAX_CONTENT_LENGTH) {
      return res.status(400).json({ 
        error: `内容长度必须在 ${MIN_CONTENT_LENGTH}-${MAX_CONTENT_LENGTH} 字符之间` 
      });
    }
    
    const id = Database.createArticle({ title, content, bgmFile });
    res.json({ id, message: '文章创建成功' });
  } catch (err) {
    logError('创建文章失败', err);
    res.status(500).json({ 
      error: process.env.NODE_ENV === 'production' 
        ? '服务器错误' 
        : err.message 
    });
  }
});

// 更新文章（需要登录）
app.put('/api/articles/:id', authMiddleware, (req, res) => {
  try {
    // ✅ 修复 C-03: 验证 ID 格式
    const id = req.params.id;
    if (!/^\d+$/.test(id)) {
      return res.status(400).json({ error: '无效的文章 ID' });
    }
    
    const { title, content, bgmFile } = req.body;
    
    // ✅ 修复 M-01: 添加输入验证
    if (!title || !content) {
      return res.status(400).json({ error: '标题和内容不能为空' });
    }
    
    if (title.length < MIN_TITLE_LENGTH || title.length > MAX_TITLE_LENGTH) {
      return res.status(400).json({ 
        error: `标题长度必须在 ${MIN_TITLE_LENGTH}-${MAX_TITLE_LENGTH} 字符之间` 
      });
    }
    
    if (content.length < MIN_CONTENT_LENGTH || content.length > MAX_CONTENT_LENGTH) {
      return res.status(400).json({ 
        error: `内容长度必须在 ${MIN_CONTENT_LENGTH}-${MAX_CONTENT_LENGTH} 字符之间` 
      });
    }
    
    const success = Database.updateArticle(id, { title, content, bgmFile });
    if (!success) {
      return res.status(404).json({ error: '文章不存在' });
    }
    res.json({ message: '文章更新成功' });
  } catch (err) {
    logError('更新文章失败', err);
    res.status(500).json({ 
      error: process.env.NODE_ENV === 'production' 
        ? '服务器错误' 
        : err.message 
    });
  }
});

// 删除文章（需要登录）
app.delete('/api/articles/:id', authMiddleware, (req, res) => {
  try {
    // ✅ 修复 C-03: 验证 ID 格式
    const id = req.params.id;
    if (!/^\d+$/.test(id)) {
      return res.status(400).json({ error: '无效的文章 ID' });
    }
    
    const success = Database.deleteArticle(id);
    if (!success) {
      return res.status(404).json({ error: '文章不存在' });
    }
    res.json({ message: '文章删除成功' });
  } catch (err) {
    logError('删除文章失败', err);
    res.status(500).json({ 
      error: process.env.NODE_ENV === 'production' 
        ? '服务器错误' 
        : err.message 
    });
  }
});

// ========== BGM 上传接口 ==========

app.post('/api/upload/bgm', authMiddleware, upload.single('file'), (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: '请选择文件' });
    }
    
    // 保存 BGM 文件记录到数据库
    const { addBgmFile } = require('./database');
    const bgmUrl = `/uploads/bgm/${req.file.filename}`;
    addBgmFile({
      filename: req.file.filename,
      originalName: req.file.originalname,
      url: bgmUrl
    });
    
    res.json({
      filename: req.file.filename,
      originalName: req.file.originalname,
      url: bgmUrl,
      message: '上传成功'
    });
  } catch (err) {
    logError('上传 BGM 文件失败', err);
    res.status(500).json({ 
      error: process.env.NODE_ENV === 'production' 
        ? '服务器错误' 
        : err.message 
    });
  }
});

// 获取所有 BGM 列表
app.get('/api/bgm', (req, res) => {
  try {
    const bgmFiles = Database.getBgmFiles();
    res.json({ files: bgmFiles });
  } catch (err) {
    logError('获取 BGM 列表失败', err);
    res.status(500).json({ 
      error: process.env.NODE_ENV === 'production' 
        ? '服务器错误' 
        : err.message 
    });
  }
});

// ========== 初始化 ==========

// 确保上传目录存在
const fs = require('fs');
const uploadsDir = path.join(__dirname, 'uploads', 'bgm');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

// 初始化数据库
Database.init();

// ✅ 修复 M-07: 添加优雅关闭处理，关闭数据库连接
const gracefulShutdown = () => {
  console.log('\n🛑 正在关闭服务器...');
  Database.close();
  process.exit(0);
};

process.on('SIGTERM', gracefulShutdown);
process.on('SIGINT', gracefulShutdown);

app.listen(PORT, () => {
  console.log(`🚀 服务器运行在 http://localhost:${PORT}`);
  console.log(`📝 环境：${process.env.NODE_ENV || 'development'}`);
  if (process.env.NODE_ENV !== 'production') {
    console.log(`⚠️  默认管理员密码：${process.env.ADMIN_PASSWORD || 'admin123'}`);
  }
});

module.exports = app;
