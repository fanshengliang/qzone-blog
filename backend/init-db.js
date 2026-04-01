const sqlite3 = require('sqlite3').verbose();
const db = new sqlite3.Database('./database.sqlite');

db.run(`
  CREATE TABLE IF NOT EXISTS articles (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    content TEXT NOT NULL,
    author TEXT DEFAULT '匿名',
    bgm TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )
`, function(err) {
  if (err) {
    console.error('创建表失败:', err.message);
  } else {
    console.log('✅ 数据表创建成功！');
  }
  db.close();
});
