const sqlite3 = require('sqlite3').verbose();
const db = new sqlite3.Database('./database.sqlite');

const article = {
  title: '广州春日天气 | 23°C 的温柔时光 🌤️',
  content: `## 🌤️ 天气概况

**时间：** 2026 年 4 月 1 日 上午
**地点：** 广州
**天气：** 多云
**温度：** 23°C

---

## 🌸 春日随笔

四月的广州，春意正浓。

23 度的气温，不冷不热，刚刚好。

多云的天空，阳光时隐时现，像极了生活中那些小确幸——不张扬，却温暖。

---

## 🎵 今日 BGM

**《精卫》**

> "我想要说，每个人都应该有自己的光"

这首歌陪伴过多少个深夜，此刻在春日的广州听来，又多了几分温柔。

---

## 💭 小思绪

这样的天气，适合：
- ☕ 在阳台喝一杯咖啡
- 📖 读一本搁置已久的书
- 🎧 戴上耳机，让音乐流淌
- ✍️ 或者，写一篇小小的博客

---

**愿你今天也有好心情。** 🌸

---

*发布于 广州 · 2026 年 4 月 1 日*`,
  author: '小樱',
  bgm: '精卫.mp3',
  created_at: new Date().toISOString()
};

db.run(
  'INSERT INTO articles (title, content, author, bgm, created_at) VALUES (?, ?, ?, ?, ?)',
  [article.title, article.content, article.author, article.bgm, article.created_at],
  function(err) {
    if (err) {
      console.error('Error:', err.message);
    } else {
      console.log('✅ 文章创建成功！');
      console.log('文章 ID:', this.lastID);
      console.log('标题:', article.title);
      console.log('BGM:', article.bgm);
    }
    db.close();
  }
);
