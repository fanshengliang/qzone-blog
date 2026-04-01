<template>
  <div class="min-h-screen bg-gray-50">
    <!-- 顶部导航 -->
    <header class="bg-white shadow">
      <div class="container mx-auto px-4 py-4 flex justify-between items-center">
        <h1 class="text-xl font-bold text-gray-800">📝 管理后台</h1>
        <button
          @click="logout"
          class="text-red-500 hover:text-red-700"
        >
          退出登录
        </button>
      </div>
    </header>

    <!-- 主内容 -->
    <main class="container mx-auto px-4 py-8">
      <div class="bg-white rounded-lg shadow-md p-6">
        <div class="flex justify-between items-center mb-6">
          <h2 class="text-2xl font-bold text-gray-800">文章管理</h2>
          <button
            @click="goToNewArticle"
            class="px-6 py-2 bg-qzone-blue text-white rounded-lg hover:bg-qzone-dark transition"
          >
            + 新建文章
          </button>
        </div>

        <div v-if="loading" class="text-center py-12">
          <p class="text-gray-600">加载中...</p>
        </div>

        <div v-else-if="articles.length === 0" class="text-center py-12">
          <div class="text-6xl mb-4">📝</div>
          <p class="text-gray-600">暂无文章</p>
          <button
            @click="goToNewArticle"
            class="mt-4 px-6 py-2 bg-qzone-blue text-white rounded hover:bg-qzone-dark"
          >
            创建第一篇文章
          </button>
        </div>

        <div v-else class="space-y-2">
          <div
            v-for="article in articles"
            :key="article.id"
            class="flex justify-between items-center p-4 bg-gray-50 rounded hover:bg-gray-100"
          >
            <div>
              <h3 class="font-medium text-gray-800">{{ article.title }}</h3>
              <p class="text-sm text-gray-500">{{ formatDate(article.publishedAt) }}</p>
            </div>
            <div class="space-x-2">
              <button
                @click="goToEditArticle(article.id)"
                class="px-4 py-2 text-qzone-blue hover:bg-blue-50 rounded"
              >
                编辑
              </button>
              <button
                @click="confirmDelete(article.id, article.title)"
                class="px-4 py-2 text-red-500 hover:bg-red-50 rounded"
              >
                删除
              </button>
            </div>
          </div>
        </div>
      </div>
    </main>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import api from '../../utils/api.js'
// ✅ 修复 m-03: 使用工具函数替代重复代码
import { formatDate } from '../../utils/date.js'

const router = useRouter()
const articles = ref([])
const loading = ref(true)

const loadArticles = async () => {
  loading.value = true
  try {
    const data = await api.getArticles(1, 100)
    articles.value = data.articles
  } catch (err) {
    console.error('加载文章失败:', err)
  } finally {
    loading.value = false
  }
}

const goToNewArticle = () => {
  router.push('/admin/article/new')
}

const goToEditArticle = (id) => {
  router.push(`/admin/article/${id}`)
}

const confirmDelete = async (id, title) => {
  if (confirm(`确定要删除文章"${title}"吗？此操作不可恢复。`)) {
    try {
      await api.deleteArticle(id)
      await loadArticles()
    } catch (err) {
      alert('删除失败：' + err.message)
    }
  }
}

const logout = () => {
  localStorage.removeItem('token')
  router.push('/admin')
}

onMounted(() => {
  loadArticles()
})
</script>
