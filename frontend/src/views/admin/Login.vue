<template>
  <div class="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-white">
    <div class="bg-white rounded-lg shadow-xl p-8 w-full max-w-md">
      <div class="text-center mb-8">
        <div class="text-5xl mb-4">🌸</div>
        <h1 class="text-2xl font-bold text-gray-800">管理后台登录</h1>
        <p class="text-gray-500 mt-2">请输入密码进入后台</p>
      </div>

      <form @submit.prevent="handleLogin" class="space-y-6">
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-2">
            🔒 密码
          </label>
          <input
            v-model="password"
            type="password"
            class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-qzone-blue focus:border-transparent"
            placeholder="请输入密码"
            required
          />
        </div>

        <div v-if="error" class="text-red-500 text-sm text-center">
          {{ error }}
        </div>

        <button
          type="submit"
          :disabled="loading"
          class="w-full py-3 bg-qzone-blue text-white rounded-lg font-medium hover:bg-qzone-dark transition disabled:opacity-50"
        >
          {{ loading ? '登录中...' : '登 录' }}
        </button>
      </form>

      <div class="mt-6 text-center text-sm text-gray-500">
        <a href="/" class="text-qzone-blue hover:underline">← 返回首页</a>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import api from '../../utils/api.js'

const router = useRouter()
const password = ref('')
const error = ref('')
const loading = ref(false)

const handleLogin = async () => {
  loading.value = true
  error.value = ''
  
  try {
    const data = await api.login(password.value)
    localStorage.setItem('token', data.token)
    router.push('/admin/dashboard')
  } catch (err) {
    error.value = err.message || '登录失败，请检查密码'
  } finally {
    loading.value = false
  }
}
</script>
