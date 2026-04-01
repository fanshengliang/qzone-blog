const { Pool } = require('pg');
require('dotenv').config();

let pool = null;

// 初始化数据库
function init() {
  const connectionString = process.env.DATABASE_URL;
  
  if (!connectionString) {
    console.warn('⚠️ 未配置 DATABASE_URL，使用 SQLite 降级方案');
    return null;
  }

  pool = new Pool({
    connectionString,
    ssl: {
      rejectUnauthorized: false // Render PostgreSQL 需要
    }
  });

  // 创建表结构
  pool.query(`
    CREATE TABLE IF NOT EXISTS articles (
      id SERIAL PRIMARY KEY,
      title TEXT NOT NULL,
      content TEXT NOT NULL,
      summary TEXT,
      bgmFile TEXT,
      createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
  `).then(() => {
    console.log('✅ PostgreSQL 表创建完成');
  }).catch(err => {
    console.error('❌ 表创建失败:', err.message);
  });

  // 创建 BGM 文件表
  pool.query(`
    CREATE TABLE IF NOT EXISTS bgm_files (
      id SERIAL PRIMARY KEY,
      filename TEXT NOT NULL,
      originalName TEXT NOT NULL,
      url TEXT NOT NULL,
      createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
  `).then(() => {
    console.log('✅ bgm_files 表创建完成');
  }).catch(err => {
    console.error('❌ 表创建失败:', err.message);
  });

  console.log('✅ PostgreSQL 数据库初始化完成');
  return pool;
}

// 关闭数据库连接
function close() {
  if (pool) {
    pool.end();
    pool = null;
    console.log('✅ 数据库连接已关闭');
  }
}

// ========== 文章操作 ==========

async function getArticles(page = 1, limit = 10) {
  if (!pool) {
    throw new Error('数据库未初始化');
  }
  const offset = (page - 1) * limit;
  const result = await pool.query(`
    SELECT id, title, summary, content, bgmFile, createdAt
    FROM articles
    ORDER BY createdAt DESC
    LIMIT $1 OFFSET $2
  `, [limit, offset]);
  
  return result.rows.map(row => ({
    id: row.id,
    title: row.title,
    summary: row.summary || (row.content ? row.content.substring(0, 100) + '...' : ''),
    bgmFile: row.bgmFile,
    publishedAt: row.createdAt
  }));
}

async function getTotalArticles() {
  if (!pool) {
    throw new Error('数据库未初始化');
  }
  const result = await pool.query('SELECT COUNT(*) as count FROM articles');
  return parseInt(result.rows[0].count);
}

async function getArticleById(id) {
  if (!pool) {
    throw new Error('数据库未初始化');
  }
  
  // 验证 ID 格式
  if (!/^\d+$/.test(String(id))) {
    throw new Error('无效的文章 ID');
  }
  
  const result = await pool.query('SELECT * FROM articles WHERE id = $1', [id]);
  const article = result.rows[0];
  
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

async function createArticle({ title, content, bgmFile }) {
  if (!pool) {
    throw new Error('数据库未初始化');
  }
  // 自动生成摘要（前 100 字）
  const summary = content.length > 100 ? content.substring(0, 100) + '...' : content;
  
  const result = await pool.query(`
    INSERT INTO articles (title, content, summary, bgmFile)
    VALUES ($1, $2, $3, $4)
    RETURNING id
  `, [title, content, summary, bgmFile || null]);
  
  return result.rows[0].id;
}

async function updateArticle(id, { title, content, bgmFile }) {
  if (!pool) {
    throw new Error('数据库未初始化');
  }
  const summary = content.length > 100 ? content.substring(0, 100) + '...' : content;
  
  const result = await pool.query(`
    UPDATE articles
    SET title = $1, content = $2, summary = $3, bgmFile = $4, updatedAt = CURRENT_TIMESTAMP
    WHERE id = $5
    RETURNING id
  `, [title, content, summary, bgmFile || null, id]);
  
  return result.rows.length > 0;
}

async function deleteArticle(id) {
  if (!pool) {
    throw new Error('数据库未初始化');
  }
  const result = await pool.query('DELETE FROM articles WHERE id = $1', [id]);
  return result.rowCount > 0;
}

// ========== BGM 文件操作 ==========

async function addBgmFile({ filename, originalName, url }) {
  if (!pool) {
    throw new Error('数据库未初始化');
  }
  const result = await pool.query(`
    INSERT INTO bgm_files (filename, originalName, url)
    VALUES ($1, $2, $3)
    RETURNING id
  `, [filename, originalName, url]);
  
  return result.rows[0].id;
}

async function getBgmFiles() {
  if (!pool) {
    throw new Error('数据库未初始化');
  }
  const result = await pool.query('SELECT * FROM bgm_files ORDER BY createdAt DESC');
  return result.rows.map(row => ({
    id: row.id,
    filename: row.filename,
    originalName: row.originalName,
    url: row.url,
    createdAt: row.createdAt
  }));
}

module.exports = {
  init,
  close,
  getArticles,
  getTotalArticles,
  getArticleById,
  createArticle,
  updateArticle,
  deleteArticle,
  addBgmFile,
  getBgmFiles
};
