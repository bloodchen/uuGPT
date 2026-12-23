<template>
  <div class="markdown-content-wrapper">
    <div v-if="loading" class="loading-container">
      <div class="loading-spinner"></div>
      <p :class="['loading-text', isDark ? 'text-white/70' : 'text-slate-600']">
        {{ $t('document.loading', { default: 'Loading...' }) }}
      </p>
    </div>
    <div v-else-if="error" class="error-container">
      <p :class="['error-text', isDark ? 'text-red-400' : 'text-red-600']">
        {{ $t('document.error', { default: 'Failed to load document' }) }}
      </p>
    </div>
    <div 
      v-else 
      :class="['markdown-content', isDark ? 'markdown-dark' : 'markdown-light']"
    >
      <VueMarkdown :source="markdownContent" />
    </div>
  </div>
</template>

<script setup>
import { ref, computed, watch, onMounted, inject } from 'vue'
import { useI18n } from 'vue-i18n'
import VueMarkdown from 'vue-markdown-render'
import { replaceDocumentVariables } from '@/docs/documentConfig'

const props = defineProps({
  docType: {
    type: String,
    required: true,
    validator: (value) => ['terms', 'privacy', 'changelog'].includes(value)
  }
})

// 从父组件注入主题状态，如果没有则使用默认值
const injectedIsDark = inject('isDark', ref(false))
const isDark = computed(() => injectedIsDark.value)

const { locale } = useI18n()

// 支持的语言列表
const SUPPORTED_LANGUAGES = ['en', 'es', 'ru', 'zh']

// 获取文档语言（如果不支持则回退到英文）
const getDocumentLanguage = (currentLocale) => {
  return SUPPORTED_LANGUAGES.includes(currentLocale) ? currentLocale : 'en'
}

const loading = ref(true)
const error = ref(false)
const markdownContent = ref('')

// 加载 Markdown 文件
const loadMarkdown = async (docType, lang) => {
  try {
    loading.value = true
    error.value = false
    
    // 动态导入 markdown 文件
    const module = await import(`@/docs/${docType}.${lang}.md?raw`)
    let content = module.default
    
    // 替换文档中的占位符变量
    content = replaceDocumentVariables(content, lang)
    
    markdownContent.value = content
    
    loading.value = false
  } catch (err) {
    // 如果当前语言不是英文，尝试加载英文版本
    if (lang !== 'en') {
      try {
        const module = await import(`@/docs/${docType}.en.md?raw`)
        let content = module.default
        
        // 替换文档中的占位符变量（回退到英文时使用英文语言代码）
        content = replaceDocumentVariables(content, 'en')
        
        markdownContent.value = content
        loading.value = false
        return
      } catch (fallbackErr) {
        // Failed to load fallback markdown
      }
    }
    
    error.value = true
    loading.value = false
  }
}

// 监听语言变化
watch(locale, (newLocale) => {
  const docLang = getDocumentLanguage(newLocale)
  loadMarkdown(props.docType, docLang)
}, { immediate: false })

// 监听 docType 变化
watch(() => props.docType, (newDocType) => {
  const docLang = getDocumentLanguage(locale.value)
  loadMarkdown(newDocType, docLang)
})

onMounted(() => {
  const docLang = getDocumentLanguage(locale.value)
  loadMarkdown(props.docType, docLang)
})
</script>

<style scoped>
.markdown-content-wrapper {
  width: 100%;
  min-height: 400px;
}

.loading-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 4rem 2rem;
}

.loading-spinner {
  width: 40px;
  height: 40px;
  border: 3px solid rgba(14, 165, 233, 0.2);
  border-top-color: rgba(14, 165, 233, 0.8);
  border-radius: 50%;
  animation: spin 1s linear infinite;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

.loading-text {
  margin-top: 1rem;
  font-size: 0.875rem;
}

.error-container {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 4rem 2rem;
}

.error-text {
  font-size: 1rem;
}

.markdown-content {
  max-width: 900px;
  margin: 0 auto;
  padding: 2rem 1.5rem;
  line-height: 1.8;
}

/* Markdown 内容样式 - 深色主题 */
.markdown-dark :deep(h1),
.markdown-dark :deep(h2),
.markdown-dark :deep(h3),
.markdown-dark :deep(h4),
.markdown-dark :deep(h5),
.markdown-dark :deep(h6) {
  color: #ffffff;
  margin-top: 2rem;
  margin-bottom: 1rem;
  font-weight: 600;
}

.markdown-dark :deep(h1) {
  font-size: 2rem;
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
  padding-bottom: 0.5rem;
}

.markdown-dark :deep(h2) {
  font-size: 1.5rem;
  margin-top: 2.5rem;
}

.markdown-dark :deep(h3) {
  font-size: 1.25rem;
}

.markdown-dark :deep(p) {
  color: rgba(255, 255, 255, 0.85);
  margin-bottom: 1rem;
}

.markdown-dark :deep(ul),
.markdown-dark :deep(ol) {
  color: rgba(255, 255, 255, 0.85);
  margin-bottom: 1rem;
  padding-left: 2rem;
}

.markdown-dark :deep(li) {
  margin-bottom: 0.5rem;
}

.markdown-dark :deep(a) {
  color: #22d3ee;
  text-decoration: underline;
}

.markdown-dark :deep(a:hover) {
  color: #06b6d4;
}

.markdown-dark :deep(strong) {
  color: #ffffff;
  font-weight: 600;
}

.markdown-dark :deep(code) {
  background: rgba(255, 255, 255, 0.1);
  color: #a78bfa;
  padding: 0.125rem 0.375rem;
  border-radius: 0.25rem;
  font-size: 0.875em;
}

.markdown-dark :deep(pre) {
  background: rgba(0, 0, 0, 0.3);
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 0.5rem;
  padding: 1rem;
  overflow-x: auto;
  margin-bottom: 1rem;
}

.markdown-dark :deep(pre code) {
  background: transparent;
  color: rgba(255, 255, 255, 0.9);
  padding: 0;
}

.markdown-dark :deep(blockquote) {
  border-left: 4px solid rgba(14, 165, 233, 0.5);
  padding-left: 1rem;
  margin-left: 0;
  color: rgba(255, 255, 255, 0.7);
  font-style: italic;
}

.markdown-dark :deep(hr) {
  border: none;
  border-top: 1px solid rgba(255, 255, 255, 0.1);
  margin: 2rem 0;
}

.markdown-dark :deep(table) {
  width: 100%;
  border-collapse: collapse;
  margin-bottom: 1rem;
}

.markdown-dark :deep(th),
.markdown-dark :deep(td) {
  border: 1px solid rgba(255, 255, 255, 0.1);
  padding: 0.5rem;
  text-align: left;
}

.markdown-dark :deep(th) {
  background: rgba(255, 255, 255, 0.05);
  font-weight: 600;
}

/* Markdown 内容样式 - 浅色主题 */
.markdown-light :deep(h1),
.markdown-light :deep(h2),
.markdown-light :deep(h3),
.markdown-light :deep(h4),
.markdown-light :deep(h5),
.markdown-light :deep(h6) {
  color: #0f2533;
  margin-top: 2rem;
  margin-bottom: 1rem;
  font-weight: 600;
}

.markdown-light :deep(h1) {
  font-size: 2rem;
  border-bottom: 1px solid rgba(14, 165, 233, 0.2);
  padding-bottom: 0.5rem;
}

.markdown-light :deep(h2) {
  font-size: 1.5rem;
  margin-top: 2.5rem;
}

.markdown-light :deep(h3) {
  font-size: 1.25rem;
}

.markdown-light :deep(p) {
  color: #334155;
  margin-bottom: 1rem;
}

.markdown-light :deep(ul),
.markdown-light :deep(ol) {
  color: #334155;
  margin-bottom: 1rem;
  padding-left: 2rem;
}

.markdown-light :deep(li) {
  margin-bottom: 0.5rem;
}

.markdown-light :deep(a) {
  color: #0ea5e9;
  text-decoration: underline;
}

.markdown-light :deep(a:hover) {
  color: #0284c7;
}

.markdown-light :deep(strong) {
  color: #0f2533;
  font-weight: 600;
}

.markdown-light :deep(code) {
  background: rgba(14, 165, 233, 0.1);
  color: #7c3aed;
  padding: 0.125rem 0.375rem;
  border-radius: 0.25rem;
  font-size: 0.875em;
}

.markdown-light :deep(pre) {
  background: #f1f5f9;
  border: 1px solid rgba(14, 165, 233, 0.2);
  border-radius: 0.5rem;
  padding: 1rem;
  overflow-x: auto;
  margin-bottom: 1rem;
}

.markdown-light :deep(pre code) {
  background: transparent;
  color: #0f2533;
  padding: 0;
}

.markdown-light :deep(blockquote) {
  border-left: 4px solid rgba(14, 165, 233, 0.5);
  padding-left: 1rem;
  margin-left: 0;
  color: #475569;
  font-style: italic;
}

.markdown-light :deep(hr) {
  border: none;
  border-top: 1px solid rgba(14, 165, 233, 0.2);
  margin: 2rem 0;
}

.markdown-light :deep(table) {
  width: 100%;
  border-collapse: collapse;
  margin-bottom: 1rem;
}

.markdown-light :deep(th),
.markdown-light :deep(td) {
  border: 1px solid rgba(14, 165, 233, 0.2);
  padding: 0.5rem;
  text-align: left;
}

.markdown-light :deep(th) {
  background: rgba(14, 165, 233, 0.05);
  font-weight: 600;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .markdown-content {
    padding: 1.5rem 1rem;
  }
  
  .markdown-content :deep(h1) {
    font-size: 1.75rem;
  }
  
  .markdown-content :deep(h2) {
    font-size: 1.375rem;
  }
  
  .markdown-content :deep(h3) {
    font-size: 1.125rem;
  }
}
</style>
