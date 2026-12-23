/**
 * 结构化数据生成工具
 * 根据页面类型生成相应的 Schema.org JSON-LD 数据
 */

import { getFullUrl } from './seoUtils'

/**
 * 生成组织信息 Schema
 * @param {Function} t - 翻译函数
 * @returns {Object} Organization Schema
 */
export function generateOrganizationSchema(t) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: 'UUGPT',
    url: 'https://uugpt.com',
    logo: 'https://uugpt.com/uugpt_favicon_512.png',
    description: t('seo.organization.description'),
    sameAs: [] // 如果有社交媒体链接，可以添加到这里
  }
}

/**
 * 生成 WebApplication Schema
 * @param {Function} t - 翻译函数
 * @returns {Object} WebApplication Schema
 */
export function generateWebApplicationSchema(t) {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebApplication',
    name: 'UUGPT',
    applicationCategory: 'BusinessApplication',
    operatingSystem: 'Web',
    url: 'https://uugpt.com',
    description: t('seo.webApplication.description'),
    offers: {
      '@type': 'Offer',
      price: '0',
      priceCurrency: 'USD'
    },
    aggregateRating: {
      '@type': 'AggregateRating',
      ratingValue: '4.8',
      reviewCount: '1000'
    }
  }
}

/**
 * 生成 SoftwareApplication Schema
 * @param {Function} t - 翻译函数
 * @returns {Object} SoftwareApplication Schema
 */
export function generateSoftwareApplicationSchema(t) {
  return {
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    name: 'UUGPT',
    description: t('seo.softwareApplication.description'),
    applicationCategory: 'ProductivityApplication',
    operatingSystem: 'Web',
    offers: {
      '@type': 'Offer',
      price: '0',
      priceCurrency: 'USD'
    },
    aggregateRating: {
      '@type': 'AggregateRating',
      ratingValue: '4.8',
      reviewCount: '1000'
    }
  }
}

/**
 * 获取路由的 SEO key
 * @param {Object} route - Vue Router 路由对象
 * @returns {string} SEO key
 */
function getRouteSEOKey(route) {
  // 优先使用路由名称
  if (route.name) {
    // 将路由名称转换为 SEO key（首字母大写）
    const name = route.name
    return name.charAt(0).toUpperCase() + name.slice(1)
  }
  
  // 如果没有路由名称，根据路径生成
  const path = route.path.replace(/^\//, '').replace(/\//g, '.') || 'home'
  // 将路径转换为 SEO key（首字母大写）
  return path.charAt(0).toUpperCase() + path.slice(1)
}

/**
 * 生成 WebPage Schema
 * @param {Object} route - Vue Router 路由对象
 * @param {Function} t - 翻译函数
 * @param {Function} te - 检查翻译键是否存在的函数（可选）
 * @returns {Object} WebPage Schema
 */
export function generateWebPageSchema(route, t, te) {
  // 检查路由是否有 SEO 配置
  const hasSEOConfig = route.meta?.seo !== undefined
  let title, description
  
  if (hasSEOConfig && route.name && te) {
    // 如果有 SEO 配置且有 te 函数，检查键是否存在
    const routeSEOKey = getRouteSEOKey(route)
    const titleKey = `seo.${routeSEOKey}.title`
    const descKey = `seo.${routeSEOKey}.description`
    
    // 只有在键存在时才使用，否则使用默认值
    title = te(titleKey) ? t(titleKey) : t('seo.default.title')
    description = te(descKey) ? t(descKey) : t('seo.default.description')
  } else {
    // 没有 SEO 配置或没有 te 函数，直接使用默认值
    title = t('seo.default.title')
    description = t('seo.default.description')
  }
  
  return {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    name: title,
    description: description,
    url: getFullUrl(route.path),
    inLanguage: route.meta?.locale || 'zh-CN',
    isPartOf: {
      '@type': 'WebSite',
      name: 'UUGPT',
      url: 'https://uugpt.com'
    }
  }
}

/**
 * 生成 BreadcrumbList Schema
 * @param {Object} route - Vue Router 路由对象
 * @param {Function} t - 翻译函数
 * @returns {Object} BreadcrumbList Schema
 */
export function generateBreadcrumbSchema(route, t) {
  const items = [
    {
      '@type': 'ListItem',
      position: 1,
      name: t('seo.breadcrumb.home', { default: '首页' }),
      item: getFullUrl('/')
    }
  ]

  // 根据路由添加面包屑项
  if (route.path !== '/') {
    // 对于面包屑，我们直接使用路由名称或路径，不尝试访问 SEO 键
    // 这样可以避免访问不存在的键导致的警告
    // 如果需要显示 SEO 标题，应该在路由配置中提供，而不是在这里查找
    const routeTitle = route.name || route.path.replace(/^\//, '') || 'Page'
    
    items.push({
      '@type': 'ListItem',
      position: items.length + 1,
      name: routeTitle,
      item: getFullUrl(route.path)
    })
  }

  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items
  }
}

/**
 * 根据路由生成结构化数据
 * @param {Object} route - Vue Router 路由对象
 * @param {string} locale - 当前语言
 * @param {Function} t - 翻译函数
 * @param {Function} te - 检查翻译键是否存在的函数（可选）
 * @returns {Object|Array} 结构化数据
 */
export function generateStructuredData(route, locale, t, te) {
  const routeName = route.name || 'home'
  
  // 基础结构化数据（所有页面都包含）
  const baseSchemas = [
    generateOrganizationSchema(t),
    generateWebApplicationSchema(t),
    generateWebPageSchema(route, t, te),
    generateBreadcrumbSchema(route, t)
  ]

  // 根据页面类型添加特定的结构化数据
  if (routeName === 'home') {
    // 首页添加 SoftwareApplication Schema
    baseSchemas.push(generateSoftwareApplicationSchema(t))
  }

  // 如果只有一个 schema，直接返回；否则返回数组
  return baseSchemas.length === 1 ? baseSchemas[0] : baseSchemas
}

