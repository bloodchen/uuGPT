import { createI18n } from 'vue-i18n'

// 自动加载 locales 目录下的所有语言包
const modules = import.meta.glob('../locales/*.json', { eager: true })

const messages = {}
for (const path in modules) {
  const lang = path.match(/\/([a-zA-Z0-9_-]+)\.json$/)?.[1]
  if (lang) {
    messages[lang] = modules[path].default
  }
}

const i18n = createI18n({
  legacy: false, // 使用 Composition API 模式
  locale: 'zh', // 默认语言
  fallbackLocale: 'en', // 回退语言
  messages,
  warnHtmlMessage: false // 关闭 HTML 消息警告，因为我们使用 v-html 安全渲染受控的翻译内容
})

export default i18n