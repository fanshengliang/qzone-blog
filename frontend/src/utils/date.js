/**
 * 日期格式化工具函数
 * ✅ 修复 m-03: 提取重复的 formatDate 函数为工具模块
 */

/**
 * 格式化日期字符串
 * @param {string|Date} dateStr - 日期字符串或 Date 对象
 * @param {Object} options - Intl.DateTimeFormat 选项
 * @returns {string} 格式化后的日期字符串
 */
export const formatDate = (dateStr, options = {}) => {
  if (!dateStr) return ''
  
  const date = typeof dateStr === 'string' ? new Date(dateStr) : dateStr
  
  if (isNaN(date.getTime())) {
    console.warn('无效的日期:', dateStr)
    return ''
  }
  
  const defaultOptions = {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit'
  }
  
  return date.toLocaleString('zh-CN', { ...defaultOptions, ...options })
}

/**
 * 格式化相对时间（如：刚刚、5 分钟前、1 小时前）
 * @param {string|Date} dateStr - 日期字符串或 Date 对象
 * @returns {string} 相对时间字符串
 */
export const formatRelativeTime = (dateStr) => {
  if (!dateStr) return ''
  
  const date = typeof dateStr === 'string' ? new Date(dateStr) : dateStr
  const now = new Date()
  const diff = now - date
  
  const seconds = Math.floor(diff / 1000)
  const minutes = Math.floor(seconds / 60)
  const hours = Math.floor(minutes / 60)
  const days = Math.floor(hours / 24)
  const months = Math.floor(days / 30)
  const years = Math.floor(days / 365)
  
  if (seconds < 60) return '刚刚'
  if (minutes < 60) return `${minutes}分钟前`
  if (hours < 24) return `${hours}小时前`
  if (days < 30) return `${days}天前`
  if (months < 12) return `${months}个月前`
  return `${years}年前`
}

/**
 * 格式化日期为 YYYY-MM-DD
 * @param {string|Date} dateStr - 日期字符串或 Date 对象
 * @returns {string} 格式化后的日期字符串
 */
export const formatDateShort = (dateStr) => {
  return formatDate(dateStr, {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit'
  })
}

export default {
  formatDate,
  formatRelativeTime,
  formatDateShort
}
