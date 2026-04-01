// ✅ 修复 M-03: 使用环境变量配置 API 地址
const API_BASE = import.meta.env.VITE_API_BASE || 'http://localhost:3000/api'

// 获取认证头
const getAuthHeaders = () => {
  const token = localStorage.getItem('token')
  return token ? {
    'Authorization': `Bearer ${token}`
  } : {}
}

// 通用请求处理
const handleResponse = async (response) => {
  if (!response.ok) {
    const data = await response.json().catch(() => ({}))
    throw new Error(data.error || '请求失败')
  }
  return response.json()
}

// ========== 认证接口 ==========

export const login = async (password) => {
  const response = await fetch(`${API_BASE}/login`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({ password })
  })
  return handleResponse(response)
}

// ========== 文章接口 ==========

export const getArticles = async (page = 1, limit = 10) => {
  const response = await fetch(`${API_BASE}/articles?page=${page}&limit=${limit}`)
  return handleResponse(response)
}

export const getArticle = async (id) => {
  // ✅ 添加 ID 格式验证
  if (!/^\d+$/.test(String(id))) {
    throw new Error('无效的文章 ID')
  }
  const response = await fetch(`${API_BASE}/articles/${id}`)
  return handleResponse(response)
}

export const createArticle = async (data) => {
  const response = await fetch(`${API_BASE}/articles`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...getAuthHeaders()
    },
    body: JSON.stringify(data)
  })
  return handleResponse(response)
}

export const updateArticle = async (id, data) => {
  // ✅ 添加 ID 格式验证
  if (!/^\d+$/.test(String(id))) {
    throw new Error('无效的文章 ID')
  }
  const response = await fetch(`${API_BASE}/articles/${id}`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      ...getAuthHeaders()
    },
    body: JSON.stringify(data)
  })
  return handleResponse(response)
}

export const deleteArticle = async (id) => {
  // ✅ 添加 ID 格式验证
  if (!/^\d+$/.test(String(id))) {
    throw new Error('无效的文章 ID')
  }
  const response = await fetch(`${API_BASE}/articles/${id}`, {
    method: 'DELETE',
    headers: getAuthHeaders()
  })
  return handleResponse(response)
}

// ========== BGM 接口 ==========

export const getBgmFiles = async () => {
  const response = await fetch(`${API_BASE}/bgm`)
  return handleResponse(response)
}

export const uploadBgm = async (formData, onProgress) => {
  const xhr = new XMLHttpRequest()
  
  return new Promise((resolve, reject) => {
    xhr.upload.addEventListener('progress', (e) => {
      if (e.lengthComputable && onProgress) {
        const progress = Math.round((e.loaded / e.total) * 100)
        onProgress(progress)
      }
    })
    
    xhr.addEventListener('load', () => {
      if (xhr.status >= 200 && xhr.status < 300) {
        resolve(JSON.parse(xhr.responseText))
      } else {
        try {
          const data = JSON.parse(xhr.responseText)
          reject(new Error(data.error || '上传失败'))
        } catch {
          reject(new Error('上传失败'))
        }
      }
    })
    
    xhr.addEventListener('error', () => {
      reject(new Error('网络错误'))
    })
    
    xhr.open('POST', `${API_BASE}/upload/bgm`)
    xhr.setRequestHeader('Authorization', getAuthHeaders()['Authorization'])
    xhr.send(formData)
  })
}

export default {
  login,
  getArticles,
  getArticle,
  createArticle,
  updateArticle,
  deleteArticle,
  getBgmFiles,
  uploadBgm
}
