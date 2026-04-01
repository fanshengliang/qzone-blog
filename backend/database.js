const Database = require('better-sqlite3');
const path = require('path');
const fs = require('fs');

const dbPath = path.join(__dirname, 'data', 'blog.db');
let db = null;

// 初始化数据库
function init() {
  // 确保数据目录存在
  const dataDir = path.join(__dirname, 'data');
  if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
  }

  db = new Database(dbPath);
  
  // ✅ 添加索引优化查询性能
  db.exec(`
    CREATE TABLE IF NOT EXISTS articles (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      content TEXT NOT NULL,
      summary TEXT,
      bgmFile TEXT,
      createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
      updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // 创建 BGM 文件记录表
  db.exec(`
    CREATE TABLE IF NOT EXISTS bgm_files (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      filename TEXT NOT NULL,
      originalName TEXT NOT NULL,
      url TEXT NOT NULL,
      createdAt DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // ✅ 添加索引优化查询性能
  db.exec(`
    CREATE INDEX IF NOT EXISTS idx_articles_createdAt ON articles(createdAt DESC);
    CREATE INDEX IF NOT EXISTS idx_bgm_files_createdAt ON bgm_files(createdAt DESC);
  `);

  console.log('✅ 数据库初始化完成');
}

// ✅ 修复 M-07: 添加数据库连接关闭方法
function close() {
  if (db) {
    db.close();
    db = null;
    console.log('✅ 数据库连接已关闭');
  }
}

// ========== 文章操作 ==========

function getArticles(page = 1, limit = 10) {
  if (!db) {
    throw new Error('数据库未初始化');
  }
  const offset = (page - 1) * limit;
  const stmt = db.prepare(`
    SELECT id, title, summary, content, bgmFile, createdAt
    FROM articles
    ORDER BY createdAt DESC
    LIMIT ? OFFSET ?
  `);
  return stmt.all(limit, offset).map(row => ({
    id: row.id,
    title: row.title,
    summary: row.summary || (row.content ? row.content.substring(0, 100) + '...' : ''),
    bgmFile: row.bgmFile,
    publishedAt: row.createdAt
  }));
}

function getTotalArticles() {
  if (!db) {
    throw new Error('数据库未初始化');
  }
  const stmt = db.prepare('SELECT COUNT(*) as count FROM articles');
  const result = stmt.get();
  return result.count;
}

// ✅ 修复 C-03: 添加 ID 格式验证（虽然 server.js 已经验证，这里作为双重保护）
function getArticleById(id) {
  if (!db) {
    throw new Error('数据库未初始化');
  }
  
  // 验证 ID 格式
  if (!/^\d+$/.test(String(id))) {
    throw new Error('无效的文章 ID');
  }
  
  const stmt = db.prepare('SELECT * FROM articles WHERE id = ?');
  const article = stmt.get(id);
  if (article) {
    return {
      id: article.id,
      title: article.title,
      content: article.content,
      summary: article.summary,
      bgmFile: article.bgmFile,
      publishedAt: article.createdAt
    };
  }
  return null;
}

function createArticle({ title, content, bgmFile }) {
  if (!db) {
    throw new Error('数据库未初始化');
  }
  // 自动生成摘要（前 100 字）
  const summary = content.length > 100 ? content.substring(0, 100) + '...' : content;
  
  const stmt = db.prepare(`
    INSERT INTO articles (title, content, summary, bgmFile)
    VALUES (?, ?, ?, ?)
  `);
  const result = stmt.run(title, content, summary, bgmFile || null);
  return result.lastInsertRowid;
}

function updateArticle(id, { title, content, bgmFile }) {
  if (!db) {
    throw new Error('数据库未初始化');
  }
  const summary = content.length > 100 ? content.substring(0, 100) + '...' : content;
  
  const stmt = db.prepare(`
    UPDATE articles
    SET title = ?, content = ?, summary = ?, bgmFile = ?, updatedAt = CURRENT_TIMESTAMP
    WHERE id = ?
  `);
  const result = stmt.run(title, content, summary, bgmFile || null, id);
  return result.changes > 0;
}

function deleteArticle(id) {
  if (!db) {
    throw new Error('数据库未初始化');
  }
  const stmt = db.prepare('DELETE FROM articles WHERE id = ?');
  const result = stmt.run(id);
  return result.changes > 0;
}

// ========== BGM 文件操作 ==========

function addBgmFile({ filename, originalName, url }) {
  if (!db) {
    throw new Error('数据库未初始化');
  }
  const stmt = db.prepare(`
    INSERT INTO bgm_files (filename, originalName, url)
    VALUES (?, ?, ?)
  `);
  const result = stmt.run(filename, originalName, url);
  return result.lastInsertRowid;
}

function getBgmFiles() {
  if (!db) {
    throw new Error('数据库未初始化');
  }
  const stmt = db.prepare('SELECT * FROM bgm_files ORDER BY createdAt DESC');
  return stmt.all().map(row => ({
    id: row.id,
    filename: row.filename,
    originalName: row.originalName,
    url: row.url,
    createdAt: row.createdAt
  }));
}

module.exports = {
  init,
  close, // ✅ 新增导出
  getArticles,
  getTotalArticles,
  getArticleById,
  createArticle,
  updateArticle,
  deleteArticle,
  addBgmFile,
  getBgmFiles
};
