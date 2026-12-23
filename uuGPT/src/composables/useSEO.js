/**
 * SEO 组合式函数
 * 在 Vue 组件中使用，方便管理页面 SEO
 */

import { watch, onMounted, onBeforeUnmount } from 'vue'
import { useRoute } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { setSEO, updateHtmlLang, getFullUrl, getLocaleCode } from '@/utils/seoUtils'
import { generateStructuredData } from '@/utils/structuredData'

/**
 * 使用 SEO 的组合式函数
 * @param {Object} options - SEO 配置选项
 * @param {Object} options.seoConfig - 路由级别的 SEO 配置（可选，会覆盖默认配置）
 */
export function useSEO(options = {}) {
  const route = useRoute()
  const { t, locale, te } = useI18n()

  // 从路由 meta 中获取 SEO 配置
  const getSEOConfig = () => {
    // 如果组件传入了自定义配置，优先使用
    if (options.seoConfig) {
      return options.seoConfig
    }

    // 否则使用路由 meta 中的配置
    const routeSEO = route.meta?.seo
    if (routeSEO) {
      return routeSEO
    }

    // 默认配置
    return {
      title: t('seo.default.title'),
      description: t('seo.default.description'),
      keywords: t('seo.default.keywords')
    }
  }

  // 应用 SEO 设置
  const applySEO = () => {
    const config = getSEOConfig()
    const currentPath = route.path
    const fullUrl = getFullUrl(currentPath)
    const localeCode = getLocaleCode(locale.value)
    
    // 获取分享图片 URL
    const imageUrl = getFullUrl('/uugpt_social_media.png')

    // 应用 SEO 标签
    setSEO({
      title: typeof config.title === 'function' ? config.title(t) : config.title,
      description: typeof config.description === 'function' ? config.description(t) : config.description,
      keywords: typeof config.keywords === 'function' ? config.keywords(t) : config.keywords,
      image: imageUrl,
      url: fullUrl,
      locale: localeCode,
      siteName: 'UUGPT',
      canonical: fullUrl
    })

    // 更新 HTML lang 属性
    updateHtmlLang(locale.value)

    // 添加结构化数据
    addStructuredData()
  }

  // 添加结构化数据
  const addStructuredData = () => {
    // 移除旧的结构化数据
    const oldScript = document.querySelector('script[type="application/ld+json"][data-seo="true"]')
    if (oldScript) {
      oldScript.remove()
    }
    
    // 生成新的结构化数据（te 函数已在 setup 顶部获取）
    const structuredData = generateStructuredData(route, locale.value, t, te)
    
    if (structuredData) {
      const script = document.createElement('script')
      script.type = 'application/ld+json'
      script.setAttribute('data-seo', 'true')
      script.textContent = JSON.stringify(structuredData)
      document.head.appendChild(script)
    }
  }

  // 监听路由变化
  watch(
    () => route.path,
    () => {
      applySEO()
    },
    { immediate: false }
  )

  // 监听语言变化
  watch(
    () => locale.value,
    () => {
      applySEO()
    }
  )

  // 组件挂载时应用 SEO
  onMounted(() => {
    applySEO()
  })

  // 组件卸载时清理（如果需要）
  onBeforeUnmount(() => {
    // 可以在这里添加清理逻辑
  })

  return {
    applySEO,
    updateSEO: applySEO
  }
}

