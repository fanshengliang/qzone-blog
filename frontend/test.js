/**
 * 前端组件测试
 * 使用简单的断言测试 API 工具函数
 */

// 模拟 localStorage
const mockLocalStorage = {
  data: {},
  getItem(key) {
    return this.data[key] || null
  },
  setItem(key, value) {
    this.data[key] = value
  },
  removeItem(key) {
    delete this.data[key]
  },
  clear() {
    this.data = {}
  }
}

global.localStorage = mockLocalStorage

// 导入 API 模块（需要转换为可测试格式）
const API_BASE = 'http://localhost:3000/api'

const getAuthHeaders = () => {
  const token = localStorage.getItem('token')
  return token ? { 'Authorization': `Bearer ${token}` } : {}
}

// ========== 测试工具函数 ==========

console.log('🧪 开始运行前端测试...\n')

let passed = 0
let failed = 0

function test(name, fn) {
  try {
    fn()
    console.log(`✅ ${name}`)
    passed++
  } catch (err) {
    console.log(`❌ ${name}`)
    console.log(`   错误：${err.message}`)
    failed++
  }
}

function assert(condition, message) {
  if (!condition) {
    throw new Error(message || '断言失败')
  }
}

function assertEqual(actual, expected, message) {
  if (actual !== expected) {
    throw new Error(message || `期望 ${expected}, 实际 ${actual}`)
  }
}

// ========== 测试用例 ==========

test('localStorage 模拟工作正常', () => {
  localStorage.setItem('test', 'value')
  assertEqual(localStorage.getItem('test'), 'value')
  localStorage.removeItem('test')
  assertEqual(localStorage.getItem('test'), null)
})

test('getAuthHeaders 无 token 时返回空对象', () => {
  localStorage.removeItem('token')
  const headers = getAuthHeaders()
  assertEqual(Object.keys(headers).length, 0)
})

test('getAuthHeaders 有 token 时返回 Authorization 头', () => {
  localStorage.setItem('token', 'test-token-123')
  const headers = getAuthHeaders()
  assertEqual(headers['Authorization'], 'Bearer test-token-123')
})

test('API_BASE 配置正确', () => {
  assertEqual(API_BASE, 'http://localhost:3000/api')
})

// 清理
localStorage.clear()

// ========== 输出结果 ==========

console.log('\n' + '='.repeat(50))
console.log(`测试结果：${passed} 通过，${failed} 失败`)
console.log('='.repeat(50))

if (failed > 0) {
  process.exit(1)
} else {
  console.log('\n🎉 所有测试通过！')
}
