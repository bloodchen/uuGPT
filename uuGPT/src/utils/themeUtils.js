/**
 * 主题管理工具函数
 * 用于在 Home 和 DocumentLayout 之间共享主题状态
 */

const THEME_STORAGE_KEY = 'uugpt_theme_preference'

/**
 * 获取系统主题偏好
 * @returns {boolean} true 表示深色，false 表示浅色
 */
export function getSystemTheme() {
  if (typeof window !== 'undefined' && window.matchMedia) {
    return window.matchMedia('(prefers-color-scheme: dark)').matches
  }
  return true // 默认深色
}

/**
 * 从 localStorage 获取保存的主题偏好
 * @returns {boolean | null} true 表示深色，false 表示浅色，null 表示未设置
 */
export function getStoredTheme() {
  if (typeof window === 'undefined') return null
  
  try {
    const stored = localStorage.getItem(THEME_STORAGE_KEY)
    if (stored === null) return null
    return stored === 'dark'
  } catch (error) {
    return null
  }
}

/**
 * 保存主题偏好到 localStorage
 * @param {boolean} isDark - true 表示深色，false 表示浅色
 */
export function saveTheme(isDark) {
  if (typeof window === 'undefined') return
  
  try {
    localStorage.setItem(THEME_STORAGE_KEY, isDark ? 'dark' : 'light')
    // 触发自定义事件，通知其他页面主题已更改
    window.dispatchEvent(new CustomEvent('theme-changed', { detail: { isDark } }))
  } catch (error) {
    // Failed to save theme
  }
}

/**
 * 获取当前主题（优先使用保存的偏好，否则使用系统主题）
 * @returns {boolean} true 表示深色，false 表示浅色
 */
export function getCurrentTheme() {
  const stored = getStoredTheme()
  if (stored !== null) {
    return stored
  }
  return getSystemTheme()
}
