<template>
  <div class="min-h-screen">
    <!-- 顶部 Banner -->
    <header class="qzone-header text-white py-6">
      <div class="container mx-auto px-4">
        <h1 class="text-3xl font-bold">🌸 我的空间 · QQ 风格博客</h1>
        <p class="mt-2 text-blue-100">记录美好时光</p>
      </div>
    </header>

    <!-- 文章列表 -->
    <main class="container mx-auto px-4 py-8">
      <div v-if="loading" class="text-center py-12">
        <div class="text-6xl mb-4">🌸</div>
        <p class="text-gray-600">加载中...</p>
      </div>

      <div v-else-if="articles.length === 0" class="text-center py-12">
        <div class="text-6xl mb-4">📝</div>
        <p class="text-gray-600">暂无文章</p>
      </div>

      <div v-else class="space-y-4">
        <div
          v-for="article in articles"
          :key="article.id"
          class="article-card bg-white rounded-lg p-6 cursor-pointer border border-blue-100"
          @click="goToArticle(article.id)"
        >
          <h2 class="text-xl font-bold text-gray-800 mb-2">📝 {{ article.title }}</h2>
          <p class="text-gray-600 mb-3 line-clamp-2">{{ article.summary }}</p>
          <div class="text-sm text-gray-400 text-right">
            {{ formatDate(article.publishedAt) }}
          </div>
        </div>
      </div>

      <!-- 分页 -->
      <div v-if="pagination.totalPages > 1" class="mt-8 flex justify-center space-x-2">
        <button
          v-for="page in pagination.totalPages"
          :key="page"
          @click="goToPage(page)"
          :class="[
            'px-4 py-2 rounded',
            page === pagination.page
              ? 'bg-qzone-blue text-white'
              : 'bg-white text-gray-700 hover:bg-blue-50'
          ]"
        >
          {{ page }}
        </button>
      </div>
    </main>

    <!-- 页脚 -->
    <footer class="mt-12 py-6 border-t border-gray-200">
      <div class="container mx-auto px-4 text-center text-gray-500 text-sm">
        © 2026 QQ Space Style Blog
      </div>
    </footer>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import api from '../utils/api.js'
// ✅ 修复 m-03: 使用工具函数替代重复代码
import { formatDate } from '../utils/date.js'

const router = useRouter()
const articles = ref([])
const loading = ref(true)
const pagination = ref({
  page: 1,
  limit: 10,
  total: 0,
  totalPages: 1
})

const loadArticles = async (page = 1) => {
  loading.value = true
  try {
    const data = await api.getArticles(page)
    articles.value = data.articles
    pagination.value = data.pagination
  } catch (err) {
    console.error('加载文章失败:', err)
  } finally {
    loading.value = false
  }
}

const goToArticle = (id) => {
  router.push(`/article/${id}`)
}

const goToPage = (page) => {
  loadArticles(page)
  window.scrollTo({ top: 0, behavior: 'smooth' })
}

onMounted(() => {
  loadArticles()
})
</script>
