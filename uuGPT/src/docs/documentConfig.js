/**
 * 文档配置
 * 用于替换文档中的占位符变量
 *
 * 应用对外版本号以根目录 package.json 为准（构建时注入 __APP_VERSION__），与 PWA manifest / service-worker 发版时一并修改。
 */

// 联系邮箱
export const CONTACT_EMAIL = 'https://commonapi.mxfast.com/static/feedback/?app=uugpt'

// 文档生效日期（可以根据实际情况修改）
export const WRITTEN_DATE = '2025-03-14'

// 文档最后更新日期（可以根据实际情况修改）
export const UPDATE_DATE = '2026-03-27'

/**
 * 根据语言格式化日期
 * @param {string} dateString - 日期字符串 (YYYY-MM-DD)
 * @param {string} locale - 语言代码
 * @returns {string} 格式化后的日期
 */
export function formatDate(dateString, locale = 'en') {
  const date = new Date(dateString)
  
  // 不同语言的日期格式
  const dateOptions = {
    en: { year: 'numeric', month: 'long', day: 'numeric' },
    zh: { year: 'numeric', month: 'long', day: 'numeric' },
    es: { year: 'numeric', month: 'long', day: 'numeric' },
    ru: { year: 'numeric', month: 'long', day: 'numeric' }
  }
  
  const options = dateOptions[locale] || dateOptions.en
  
  try {
    return date.toLocaleDateString(locale, options)
  } catch (error) {
    // 如果格式化失败，返回原始日期
    return dateString
  }
}

/**
 * 获取文档变量替换映射
 * @param {string} locale - 当前语言代码
 * @returns {Object} 变量替换映射对象
 */
export function getDocumentVariables(locale = 'en') {
  return {
    contactEmail: CONTACT_EMAIL,
    writtenDate: formatDate(WRITTEN_DATE, locale),
    updateDate: formatDate(UPDATE_DATE, locale)
  }
}

/**
 * 替换文档中的占位符变量
 * @param {string} content - Markdown 内容
 * @param {string} locale - 当前语言代码
 * @returns {string} 替换后的内容
 */
export function replaceDocumentVariables(content, locale = 'en') {
  const variables = getDocumentVariables(locale)
  
  // 替换所有变量占位符
  let result = content
  result = result.replace(/\{contactEmail\}/g, variables.contactEmail)
  result = result.replace(/\{writtenDate\}/g, variables.writtenDate)
  result = result.replace(/\{updateDate\}/g, variables.updateDate)
  
  return result
}
