/**
 * SEO 工具函数
 * 用于动态更新页面的 SEO 相关标签
 */

/**
 * 更新页面标题
 * @param {string} title - 页面标题
 */
export function updateTitle(title) {
  if (title) {
    document.title = title
  }
}

/**
 * 更新或创建 meta 标签
 * @param {string} name - meta 标签的 name 或 property
 * @param {string} content - meta 标签的内容
 * @param {string} type - 类型：'name' 或 'property'
 */
export function updateMetaTag(name, content, type = 'name') {
  if (!content) return

  let meta = document.querySelector(`meta[${type}="${name}"]`)
  
  if (!meta) {
    meta = document.createElement('meta')
    meta.setAttribute(type, name)
    document.head.appendChild(meta)
  }
  
  meta.setAttribute('content', content)
}

/**
 * 更新或创建 link 标签
 * @param {string} rel - link 标签的 rel 属性
 * @param {string} href - link 标签的 href 属性
 */
export function updateLinkTag(rel, href) {
  if (!href) return

  let link = document.querySelector(`link[rel="${rel}"]`)
  
  if (!link) {
    link = document.createElement('link')
    link.setAttribute('rel', rel)
    document.head.appendChild(link)
  }
  
  link.setAttribute('href', href)
}

/**
 * 更新 HTML lang 属性
 * @param {string} lang - 语言代码
 */
export function updateHtmlLang(lang) {
  if (lang && document.documentElement) {
    document.documentElement.setAttribute('lang', lang)
  }
}

/**
 * 设置完整的 SEO meta 标签
 * @param {Object} seoData - SEO 数据对象
 * @param {string} seoData.title - 页面标题
 * @param {string} seoData.description - 页面描述
 * @param {string} seoData.keywords - 关键词（逗号分隔）
 * @param {string} seoData.image - 分享图片URL
 * @param {string} seoData.url - 页面URL
 * @param {string} seoData.type - Open Graph 类型
 * @param {string} seoData.locale - 语言区域
 * @param {string} seoData.siteName - 网站名称
 * @param {string} seoData.canonical - Canonical URL
 */
export function setSEO(seoData) {
  const {
    title,
    description,
    keywords,
    image,
    url,
    type = 'website',
    locale = 'zh_CN',
    siteName = 'UUGPT',
    canonical
  } = seoData

  // 更新标题
  if (title) {
    updateTitle(title)
  }

  // 基础 meta 标签
  if (description) {
    updateMetaTag('description', description)
  }
  
  if (keywords) {
    updateMetaTag('keywords', keywords)
  }

  // Open Graph 标签
  if (title) {
    updateMetaTag('og:title', title, 'property')
  }
  if (description) {
    updateMetaTag('og:description', description, 'property')
  }
  if (image) {
    updateMetaTag('og:image', image, 'property')
  }
  if (url) {
    updateMetaTag('og:url', url, 'property')
  }
  updateMetaTag('og:type', type, 'property')
  updateMetaTag('og:locale', locale, 'property')
  updateMetaTag('og:site_name', siteName, 'property')

  // Twitter Card 标签
  updateMetaTag('twitter:card', 'summary_large_image')
  if (title) {
    updateMetaTag('twitter:title', title)
  }
  if (description) {
    updateMetaTag('twitter:description', description)
  }
  if (image) {
    updateMetaTag('twitter:image', image)
  }

  // Canonical URL
  if (canonical) {
    updateLinkTag('canonical', canonical)
  }
}

/**
 * 获取完整的页面 URL
 * @param {string} path - 路径
 * @returns {string} 完整的 URL
 */
export function getFullUrl(path = '') {
  const baseUrl = 'https://uugpt.com'
  const cleanPath = path.startsWith('/') ? path : `/${path}`
  return `${baseUrl}${cleanPath}`
}

/**
 * 获取语言对应的 locale 代码
 * @param {string} lang - 语言代码 (zh, en, etc.)
 * @returns {string} locale 代码
 */
export function getLocaleCode(lang) {
  const localeMap = {
    zh: 'zh_CN',
    en: 'en_US',
    es: 'es_ES',
    ru: 'ru_RU',
    ja: 'ja_JP',
    ko: 'ko_KR',
    fr: 'fr_FR',
    de: 'de_DE',
    it: 'it_IT',
    pt: 'pt_PT',
    ar: 'ar_SA',
    hi: 'hi_IN',
    th: 'th_TH',
    vi: 'vi_VN',
    tr: 'tr_TR',
    pl: 'pl_PL',
    nl: 'nl_NL',
    sv: 'sv_SE',
    da: 'da_DK',
    fi: 'fi_FI',
    no: 'no_NO'
  }
  return localeMap[lang] || 'en_US'
}

