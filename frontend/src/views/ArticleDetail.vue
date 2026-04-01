<template>
  <div class="min-h-screen pb-32">
    <!-- 返回按钮 -->
    <div class="container mx-auto px-4 py-4">
      <button
        @click="goBack"
        class="text-qzone-blue hover:text-qzone-dark flex items-center"
      >
        ← 返回列表
      </button>
    </div>

    <!-- 文章内容 -->
    <main class="container mx-auto px-4">
      <div v-if="loading" class="text-center py-12">
        <div class="text-6xl mb-4">🌸</div>
        <p class="text-gray-600">加载中...</p>
      </div>

      <div v-else-if="!article" class="text-center py-12">
        <div class="text-6xl mb-4">😢</div>
        <p class="text-gray-600">文章不存在</p>
        <button
          @click="goBack"
          class="mt-4 px-6 py-2 bg-qzone-blue text-white rounded hover:bg-qzone-dark"
        >
          返回首页
        </button>
      </div>

      <!-- ✅ 修复 C-04: 使用 v-html 渲染经过 sanitize 的 HTML 内容 -->
      <article v-else class="bg-white rounded-lg shadow-md p-8 max-w-4xl mx-auto">
        <h1 class="text-3xl font-bold text-gray-800 mb-4">{{ article.title }}</h1>
        <div class="text-sm text-gray-400 mb-6">
          发布于 {{ formatDate(article.publishedAt) }}
        </div>
        <div class="prose max-w-none">
          <div 
            class="text-gray-700 leading-relaxed article-content"
            v-html="renderedContent"
          ></div>
        </div>
      </article>
    </main>

    <!-- BGM 播放器 -->
    <BgmPlayer
      v-if="article?.bgmFile"
      :src="article.bgmFile"
    />
    <div v-else-if="article" class="fixed bottom-0 left-0 right-0 bg-gray-800 text-white py-4 text-center">
      <p>🎵 无背景音乐</p>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import api from '../utils/api.js'
import BgmPlayer from '../components/BgmPlayer.vue'
// ✅ 修复 C-04: 引入 DOMPurify 和 marked 进行安全的 Markdown 渲染
import DOMPurify from 'dompurify'
import { marked } from 'marked'

const router = useRouter()
const route = useRoute()
const article = ref(null)
const loading = ref(true)

const loadArticle = async () => {
  loading.value = true
  try {
    article.value = await api.getArticle(route.params.id)
  } catch (err) {
    console.error('加载文章失败:', err)
    article.value = null
  } finally {
    loading.value = false
  }
}

const goBack = () => {
  router.push('/')
}

const formatDate = (dateStr) => {
  const date = new Date(dateStr)
  return date.toLocaleString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit'
  })
}

// ✅ 修复 C-04: 使用 marked 解析 Markdown，使用 DOMPurify 清除潜在的 XSS 攻击
const renderedContent = computed(() => {
  if (!article.value?.content) return ''
  
  try {
    // 1. 将 Markdown 转换为 HTML
    const html = marked(article.value.content)
    // 2. 使用 DOMPurify 清理 HTML，移除危险的脚本和属性
    return DOMPurify.sanitize(html, {
      ALLOWED_TAGS: ['p', 'br', 'strong', 'em', 'b', 'i', 'u', 's', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'ul', 'ol', 'li', 'blockquote', 'pre', 'code', 'a', 'img', 'hr', 'table', 'thead', 'tbody', 'tr', 'th', 'td', 'div', 'span'],
      ALLOWED_ATTR: ['href', 'src', 'alt', 'title', 'target', 'rel', 'class', 'id'],
      ADD_TAGS: ['mark'],
      ADD_ATTR: ['target']
    })
  } catch (err) {
    console.error('Markdown 渲染失败:', err)
    // 如果渲染失败，返回纯文本（进行 HTML 转义）
    return article.value.content
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;')
  }
})

onMounted(() => {
  loadArticle()
})
</script>

<style scoped>
.article-content :deep(a) {
  color: #3b82f6;
  text-decoration: underline;
}

.article-content :deep(pre) {
  background-color: #f3f4f6;
  padding: 1rem;
  border-radius: 0.5rem;
  overflow-x: auto;
}

.article-content :deep(code) {
  background-color: #f3f4f6;
  padding: 0.2rem 0.4rem;
  border-radius: 0.25rem;
  font-family: monospace;
}

.article-content :deep(blockquote) {
  border-left: 4px solid #3b82f6;
  padding-left: 1rem;
  margin: 1rem 0;
  color: #6b7280;
}

.article-content :deep(img) {
  max-width: 100%;
  height: auto;
  border-radius: 0.5rem;
  margin: 1rem 0;
}

.article-content :deep(table) {
  width: 100%;
  border-collapse: collapse;
  margin: 1rem 0;
}

.article-content :deep(th),
.article-content :deep(td) {
  border: 1px solid #e5e7eb;
  padding: 0.5rem;
  text-align: left;
}

.article-content :deep(th) {
  background-color: #f9fafb;
  font-weight: 600;
}
</style>
