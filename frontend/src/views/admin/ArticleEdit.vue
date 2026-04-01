<template>
  <div class="min-h-screen bg-gray-50">
    <!-- 顶部导航 -->
    <header class="bg-white shadow">
      <div class="container mx-auto px-4 py-4">
        <button
          @click="goBack"
          class="text-qzone-blue hover:text-qzone-dark"
        >
          ← 返回列表
        </button>
      </div>
    </header>

    <!-- 编辑表单 -->
    <main class="container mx-auto px-4 py-8">
      <div class="bg-white rounded-lg shadow-md p-6 max-w-4xl mx-auto">
        <h2 class="text-2xl font-bold text-gray-800 mb-6">
          {{ isEdit ? '编辑文章' : '新建文章' }}
        </h2>

        <form @submit.prevent="handleSubmit" class="space-y-6">
          <!-- 标题 -->
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">
              文章标题 <span class="text-red-500">*</span>
            </label>
            <input
              v-model="form.title"
              type="text"
              class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-qzone-blue focus:border-transparent"
              placeholder="请输入标题（最多 100 字）"
              maxlength="100"
              required
            />
          </div>

          <!-- BGM 选择 -->
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">
              背景音乐
            </label>
            <div class="flex space-x-2">
              <select
                v-model="form.bgmFile"
                class="flex-1 px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-qzone-blue focus:border-transparent"
              >
                <option value="">无背景音乐</option>
                <option v-for="bgm in bgmFiles" :key="bgm.id" :value="bgm.url">
                  {{ bgm.originalName }}
                </option>
              </select>
              <button
                type="button"
                @click="showUploadModal = true"
                class="px-4 py-3 bg-qzone-blue text-white rounded-lg hover:bg-qzone-dark"
              >
                🎵 上传 BGM
              </button>
            </div>
            <p class="text-sm text-gray-500 mt-1">支持 MP3/WAV/OGG 格式，最大 10MB</p>
          </div>

          <!-- 内容 -->
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">
              文章内容 <span class="text-red-500">*</span>
            </label>
            <textarea
              v-model="form.content"
              rows="15"
              class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-qzone-blue focus:border-transparent font-mono"
              placeholder="请输入文章内容（支持 Markdown 格式）"
              required
            ></textarea>
            <p class="text-sm text-gray-500 mt-1">提示：换行会被保留</p>
          </div>

          <!-- 错误提示 -->
          <div v-if="error" class="text-red-500 text-sm">
            {{ error }}
          </div>

          <!-- 操作按钮 -->
          <div class="flex justify-end space-x-4 pt-4">
            <button
              type="button"
              @click="goBack"
              class="px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50"
            >
              取消
            </button>
            <button
              type="submit"
              :disabled="loading"
              class="px-6 py-3 bg-qzone-blue text-white rounded-lg hover:bg-qzone-dark transition disabled:opacity-50"
            >
              {{ loading ? '保存中...' : '保存' }}
            </button>
          </div>
        </form>
      </div>
    </main>

    <!-- 上传 BGM 弹窗 -->
    <div
      v-if="showUploadModal"
      class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50"
      @click.self="showUploadModal = false"
    >
      <div class="bg-white rounded-lg p-6 w-full max-w-md">
        <h3 class="text-xl font-bold text-gray-800 mb-4">上传 BGM</h3>
        
        <div class="mb-4">
          <input
            type="file"
            @change="onFileChange"
            accept=".mp3,.wav,.ogg"
            class="w-full"
          />
          <p class="text-sm text-gray-500 mt-1">支持 MP3/WAV/OGG 格式，最大 10MB</p>
        </div>

        <div v-if="uploadProgress > 0" class="mb-4">
          <div class="w-full bg-gray-200 rounded-full h-2">
            <div
              class="bg-qzone-blue h-2 rounded-full transition-all"
              :style="{ width: uploadProgress + '%' }"
            ></div>
          </div>
          <p class="text-sm text-gray-600 mt-1">上传中... {{ uploadProgress }}%</p>
        </div>

        <div v-if="uploadError" class="text-red-500 text-sm mb-4">
          {{ uploadError }}
        </div>

        <div class="flex justify-end space-x-2">
          <button
            type="button"
            @click="showUploadModal = false"
            class="px-4 py-2 border border-gray-300 text-gray-700 rounded hover:bg-gray-50"
          >
            取消
          </button>
          <button
            type="button"
            @click="uploadFile"
            :disabled="!selectedFile || uploading"
            class="px-4 py-2 bg-qzone-blue text-white rounded hover:bg-qzone-dark disabled:opacity-50"
          >
            {{ uploading ? '上传中...' : '上传' }}
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import api from '../../utils/api.js'

const router = useRouter()
const route = useRoute()
const isEdit = computed(() => !!route.params.id)

const form = ref({
  title: '',
  content: '',
  bgmFile: ''
})

const bgmFiles = ref([])
const loading = ref(false)
const error = ref('')

// 上传相关
const showUploadModal = ref(false)
const selectedFile = ref(null)
const uploadProgress = ref(0)
const uploadError = ref('')
const uploading = ref(false)

const loadArticle = async () => {
  if (!isEdit.value) return
  
  try {
    const article = await api.getArticle(route.params.id)
    form.value = {
      title: article.title,
      content: article.content,
      bgmFile: article.bgmFile || ''
    }
  } catch (err) {
    error.value = '加载文章失败：' + err.message
  }
}

const loadBgmFiles = async () => {
  try {
    const data = await api.getBgmFiles()
    bgmFiles.value = data.files
  } catch (err) {
    console.error('加载 BGM 列表失败:', err)
  }
}

const onFileChange = (e) => {
  const file = e.target.files[0]
  if (file) {
    // 验证文件大小
    if (file.size > 10 * 1024 * 1024) {
      uploadError.value = '文件大小不能超过 10MB'
      selectedFile.value = null
      return
    }
    selectedFile.value = file
    uploadError.value = ''
  }
}

const uploadFile = async () => {
  if (!selectedFile.value) return
  
  uploading.value = true
  uploadError.value = ''
  uploadProgress.value = 0
  
  try {
    const formData = new FormData()
    formData.append('file', selectedFile.value)
    
    const result = await api.uploadBgm(formData, (progress) => {
      uploadProgress.value = progress
    })
    
    // 上传成功后选择该 BGM
    form.value.bgmFile = result.url
    showUploadModal.value = false
    selectedFile.value = null
    
    // 刷新 BGM 列表
    await loadBgmFiles()
  } catch (err) {
    uploadError.value = err.message || '上传失败'
  } finally {
    uploading.value = false
  }
}

const handleSubmit = async () => {
  loading.value = true
  error.value = ''
  
  try {
    if (isEdit.value) {
      await api.updateArticle(route.params.id, form.value)
    } else {
      await api.createArticle(form.value)
    }
    router.push('/admin/dashboard')
  } catch (err) {
    error.value = err.message || '保存失败'
  } finally {
    loading.value = false
  }
}

const goBack = () => {
  router.push('/admin/dashboard')
}

onMounted(() => {
  loadArticle()
  loadBgmFiles()
})
</script>
