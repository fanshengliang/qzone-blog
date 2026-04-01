const assert = require('assert');
const Database = require('./database');
const path = require('path');
const fs = require('fs');

// 测试前清理数据库
const dbPath = path.join(__dirname, 'data', 'blog-test.db');
if (fs.existsSync(dbPath)) {
  fs.unlinkSync(dbPath);
}

console.log('🧪 开始运行后端测试...\n');

let passed = 0;
let failed = 0;

function test(name, fn) {
  try {
    fn();
    console.log(`✅ ${name}`);
    passed++;
  } catch (err) {
    console.log(`❌ ${name}`);
    console.log(`   错误：${err.message}`);
    failed++;
  }
}

// 初始化数据库
Database.init();

// ========== 数据库操作测试 ==========

test('创建文章', () => {
  const id = Database.createArticle({
    title: '测试文章',
    content: '这是测试文章内容，用于验证数据库操作是否正常。'.repeat(10),
    bgmFile: '/uploads/bgm/test.mp3'
  });
  assert(id > 0, '文章 ID 应该大于 0');
});

test('获取文章列表', () => {
  const articles = Database.getArticles(1, 10);
  assert(Array.isArray(articles), '文章列表应该是数组');
  assert(articles.length > 0, '应该至少有一篇文章');
});

test('获取文章总数', () => {
  const total = Database.getTotalArticles();
  assert(total > 0, '文章总数应该大于 0');
});

test('根据 ID 获取文章', () => {
  const article = Database.getArticleById(1);
  assert(article !== null, '应该能找到文章');
  assert(article.title === '测试文章', '文章标题应该匹配');
  assert(article.content.includes('这是测试文章内容', '文章内容应该匹配'));
});

test('更新文章', () => {
  const success = Database.updateArticle(1, {
    title: '更新后的测试文章',
    content: '更新后的内容',
    bgmFile: '/uploads/bgm/new.mp3'
  });
  assert(success === true, '更新应该成功');
  
  const article = Database.getArticleById(1);
  assert(article.title === '更新后的测试文章', '标题应该已更新');
});

test('删除文章', () => {
  const success = Database.deleteArticle(1);
  assert(success === true, '删除应该成功');
  
  const article = Database.getArticleById(1);
  assert(article === null, '文章应该已被删除');
});

test('添加 BGM 文件记录', () => {
  const id = Database.addBgmFile({
    filename: 'test.mp3',
    originalName: '测试音乐.mp3',
    url: '/uploads/bgm/test.mp3'
  });
  assert(id > 0, 'BGM 文件 ID 应该大于 0');
});

test('获取 BGM 文件列表', () => {
  const files = Database.getBgmFiles();
  assert(Array.isArray(files), 'BGM 文件列表应该是数组');
  assert(files.length > 0, '应该至少有一个 BGM 文件');
});

// ========== 摘要生成测试 ==========

test('自动生成摘要（长内容）', () => {
  const longContent = '这是一段很长的内容'.repeat(50);
  const id = Database.createArticle({
    title: '摘要测试',
    content: longContent,
    bgmFile: null
  });
  
  const article = Database.getArticleById(id);
  assert(article.summary.length <= 103, '摘要长度应该不超过 103 字符（100+...）');
  assert(article.summary.endsWith('...'), '长内容摘要应该以...结尾');
  
  Database.deleteArticle(id);
});

test('自动生成摘要（短内容）', () => {
  const shortContent = '短内容';
  const id = Database.createArticle({
    title: '短摘要测试',
    content: shortContent,
    bgmFile: null
  });
  
  const article = Database.getArticleById(id);
  assert(article.summary === shortContent, '短内容摘要应该等于原文');
  
  Database.deleteArticle(id);
});

// ========== 分页测试 ==========

test('分页获取文章', () => {
  // 创建 15 篇文章
  for (let i = 0; i < 15; i++) {
    Database.createArticle({
      title: `分页测试文章${i}`,
      content: `内容${i}`,
      bgmFile: null
    });
  }
  
  const page1 = Database.getArticles(1, 10);
  const page2 = Database.getArticles(2, 10);
  
  assert(page1.length === 10, '第一页应该有 10 篇文章');
  assert(page2.length === 5, '第二页应该有 5 篇文章');
  assert(page1[0].title !== page2[0].title, '两页的文章应该不同');
  
  // 清理测试数据
  const allArticles = Database.getArticles(1, 100);
  allArticles.forEach(article => {
    if (article.title.includes('分页测试')) {
      Database.deleteArticle(article.id);
    }
  });
});

// ========== 输出结果 ==========

console.log('\n' + '='.repeat(50));
console.log(`测试结果：${passed} 通过，${failed} 失败`);
console.log('='.repeat(50));

if (failed > 0) {
  process.exit(1);
} else {
  console.log('\n🎉 所有测试通过！');
}
