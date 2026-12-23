<template>
    <div ref="messageContentRef" class="chat-message-content break-words min-w-0 " style="overflow-wrap: break-word;">
        <!-- <VueMarkdown :source="message" /> -->
        <VueMarkdownIt 
        :source="message"
        :options="markdownOptions"
        :plugins="markdownPlugins"
        
      />
        <TypingCursor v-if="isStreaming" />
    </div>
     <!-- <h3>{{ message }}</h3> -->
</template>

<script setup>
import { computed,onMounted,reactive,ref,onUnmounted,nextTick,watch } from 'vue';
// import VueMarkdown from 'vue-markdown-render';
import TypingCursor from './TypingCursor.vue';
import { useChatStore } from '@/stores/chatStores';
import { useI18n } from 'vue-i18n';

import {customCodeBlockRenderer} from './markdownRenderer.js'
import VueMarkdownIt from 'vue3-markdown-it'
import markdownItHighlightjs from 'markdown-it-highlightjs'
// 导入样式
import 'highlight.js/styles/github.css'
const chatStore = useChatStore();
const { t, locale } = useI18n();

const props = defineProps({
  message: { type: String, required: true },
  isStreaming: { type: Boolean, required: false, default: false },
})
// const content = 'test\n\n```python\nprint("Hello, World!")\n```'

const messageContentRef = ref(null)

// 处理复制按钮点击
const handleCopyButtonClick = async (event) => {
  // 检查是否是复制按钮
  const copyButton = event.target.closest('.copy-button')
  if (!copyButton) return

  event.preventDefault()
  event.stopPropagation()

  // 获取代码块的 ID
  const codeId = copyButton.getAttribute('data-code-id')
  if (!codeId) return

  // 查找对应的 code 元素
  const codeElement = document.getElementById(codeId)
  if (!codeElement) return

  // 获取代码的纯文本内容（去除 HTML 标签）
  const codeText = codeElement.textContent || codeElement.innerText

  try {
    // 复制到剪贴板
    await navigator.clipboard.writeText(codeText)
    
    // 更新按钮文本为"已复制"
    const copyTextSpan = copyButton.querySelector('.copy-text')
    if (copyTextSpan) {
      copyTextSpan.textContent = t('code.copied')
      copyButton.classList.add('copied')
      
      // 2秒后恢复为翻译后的"复制"文本
      setTimeout(() => {
        copyTextSpan.textContent = t('code.copy')
        copyButton.classList.remove('copied')
      }, 2000)
    }
  } catch (error) {
    // 如果 Clipboard API 失败，使用传统的复制方法
    try {
      const textArea = document.createElement('textarea')
      textArea.value = codeText
      textArea.style.position = 'fixed'
      textArea.style.opacity = '0'
      document.body.appendChild(textArea)
      textArea.select()
      document.execCommand('copy')
      document.body.removeChild(textArea)
      
      // 更新按钮文本
      const copyTextSpan = copyButton.querySelector('.copy-text')
      if (copyTextSpan) {
        copyTextSpan.textContent = t('code.copied')
        copyButton.classList.add('copied')
        setTimeout(() => {
          copyTextSpan.textContent = t('code.copy')
          copyButton.classList.remove('copied')
        }, 2000)
      }
    } catch (fallbackError) {
      // Fallback copy method failed
    }
  }
}

// 更新所有复制按钮的文本（使用 i18n）
const updateCopyButtonsText = () => {
  if (!messageContentRef.value) return
  const copyButtons = messageContentRef.value.querySelectorAll('.copy-button .copy-text')
  const copiedText = t('code.copied')
  
  copyButtons.forEach(span => {
    const currentText = span.textContent.trim()
    // 如果按钮不在"已复制"状态，更新为当前语言的"复制"文本
    // 硬编码的"复制"也会被更新为翻译文本
    if (currentText !== copiedText && !span.closest('.copy-button').classList.contains('copied')) {
      span.textContent = t('code.copy')
    }
  })
}

onMounted(() => {
  // 等待 DOM 更新后添加事件监听器和更新按钮文本
  nextTick(() => {
    // 使用事件委托，监听整个消息区域的点击事件
    if (messageContentRef.value) {
      messageContentRef.value.addEventListener('click', handleCopyButtonClick)
      // 更新所有复制按钮的文本为 i18n 翻译
      updateCopyButtonsText()
    }
  })
})

// 监听 message 变化，当内容更新时重新更新按钮文本
watch(() => props.message, () => {
  nextTick(() => {
    updateCopyButtonsText()
  })
})

// 监听语言变化，更新复制按钮文本
watch(locale, () => {
  nextTick(() => {
    updateCopyButtonsText()
  })
})

onUnmounted(() => {
  // 清理事件监听器
  if (messageContentRef.value) {
    messageContentRef.value.removeEventListener('click', handleCopyButtonClick)
  }
})
const markdownOptions = {
  html: false,           // 允许HTML标签
  xhtmlOut: true,       // 使用XHTML输出
  breaks: true,         // 转换 \n 为 <br>
  linkify: true,        // 自动识别链接
  typographer: true,    // 启用语言替换和引号美化
//   quotes: '""''',   // 引号替换对
}

// Markdown 插件配置（仅代码高亮）
// const markdownPlugins = [
//   {
//     plugin: markdownItHighlightjs,
//     options: {
//       auto: true,
//       code: true,
//       inline: true,
//       ignoreIllegals:true,
//     }
//   }
// ]


const markdownPlugins = [
  {
    plugin: customCodeBlockRenderer,  // 自定义 renderer 插件
    options: {}
  }
]
</script>

<style scoped>
/* 确保 VueMarkdown 渲染的所有元素都能正确换行 */
.chat-message-content :deep(*) {
  max-width: 100%;
  word-wrap: break-word;
  overflow-wrap: break-word;
  word-break: break-word;
}

.chat-message-content {
  width: 100%;
}

/* 特别处理可能不换行的元素 */
.chat-message-content :deep(p),
.chat-message-content :deep(div),
.chat-message-content :deep(span),
.chat-message-content :deep(a),
.chat-message-content :deep(li),
.chat-message-content :deep(td),
.chat-message-content :deep(th) {
  word-wrap: break-word;
  overflow-wrap: break-word;
  word-break: break-word;
  max-width: 100%;
}

/* 代码块和表格需要特殊处理 */
.chat-message-content :deep(pre) {
  white-space: pre-wrap;
  word-wrap: break-word;
  overflow-wrap: break-word;
  word-break: break-word;
  max-width: 100%;
  overflow-x: auto;
}

.chat-message-content :deep(code) {
  word-wrap: break-word;
  overflow-wrap: break-word;
  word-break: break-word;
}

.chat-message-content :deep(table) {
  max-width: 100%;
  table-layout: fixed;
  word-wrap: break-word;
}

.chat-message-content :deep(img) {
  max-width: 100%;
  height: auto;
}

.chat-message-content :deep(h1) {
 font-size: 1.5rem;
 line-height: 1.5;
 font-weight: 600;
 margin-top: 0.5rem;
}
.chat-message-content :deep(h2) {
 font-size: 1.25rem;
 line-height: 1.5;
 font-weight: 600;
 margin-top: 0.5rem;
}
.chat-message-content :deep(h3) {
font-size: 1.125rem;
line-height: 1.5;
font-weight: 600;
margin-top: 0.5rem;
}

.chat-message-content :deep(h4) {
font-size: 1.0625rem;
line-height: 1.5;
font-weight: 600;
margin-top: 0.5rem;
}
.chat-message-content :deep(h5) {
font-size: 1rem;
line-height: 1.5;
font-weight: 600;
margin-top: 0.25rem;
}
.chat-message-content :deep(h6) {
font-size: 1rem;
line-height: 1.5;
font-weight: 600;
margin-top: 0.25rem;
}
.chat-message-content :deep(p) {
font-size: 1rem;
line-height: 1.5;
font-weight: 400;
}

.chat-message-content :deep(a) {
color: #4a928c;
text-decoration: none;
font-weight: 500;
cursor: pointer;
}
.chat-message-content :deep(a:hover) {
text-decoration: underline;
}

.chat-message-content :deep(img){
max-width: 100%;
height: auto;
margin-top: 0.5rem;
margin-bottom: 0.5rem;
border-radius: 0.25rem;
box-shadow: 0 0 0.5rem rgba(0, 0, 0, 0.1);
}

.chat-message-content :deep(blockquote) {
font-size: 1rem;
line-height: 1.5;
font-weight: 400;
margin-left: 0.5rem;
margin-top: 0.25rem;
margin-bottom: 0.25rem;
padding: 0.5rem 1rem;
background-color: #f1f5f9;
border-left: 0.25rem solid #64748b;
border-radius: 0.25rem;
font-style: italic;
color: #475569;
}

.chat-message-content :deep(ul) {
font-size: 1rem;
list-style-type: disc;
line-height: 1.5;
margin-left: 1rem;
margin-top: 0.25rem;
margin-bottom: 0.25rem;
padding-left: 1.5rem;
list-style-position: outside;
}

/* 嵌套列表使用不同的样式 */
.chat-message-content :deep(ul ul) {
list-style-type: circle;
}

.chat-message-content :deep(ul ul ul) {
list-style-type: square;
}

.chat-message-content :deep(ol) {
list-style-type: decimal;
margin-left: 1rem;
margin-top: 0.25rem;
margin-bottom: 0.25rem;
padding-left: 1.5rem;
list-style-position: outside;
font-size: 1rem;
line-height: 1.5;
font-weight: 400;
}

/* 让有序列表的数字加粗 */
.chat-message-content :deep(ol li::marker) {
font-weight: 700;
}

/* 嵌套有序列表使用不同的样式 */
.chat-message-content :deep(ol ol) {
list-style-type: lower-alpha;
}

.chat-message-content :deep(ol ol ol) {
list-style-type: lower-roman;
}

.chat-message-content :deep(table) {
width: 100%;
border-collapse: collapse;
margin-top: 0.75rem;
margin-bottom: 0.75rem;
border: 1px solid #e0e0e0;
border-radius: 0.25rem;
overflow: hidden;
box-shadow: 0 0.0625rem 0.1875rem rgba(0, 0, 0, 0.1);
background-color: #fff;
}

/* 表头样式 */
.chat-message-content :deep(table th) {
background-color: #cbd5e1;
color: #1e293b;
font-weight: 600;
padding: 0.625rem 0.625rem;
text-align: left;
border-bottom: 0.125rem solid #94a3b8;
font-size: 0.9375rem;
}

/* 表格单元格样式 */
.chat-message-content :deep(table td) {
padding: 0.5rem 0.625rem;
border-bottom: 1px solid #e8e8e8;
font-size: 0.9375rem;
line-height: 1.5;
}

/* 表格行样式 - 斑马纹效果 */
.chat-message-content :deep(table tr:nth-child(even)) {
background-color: #f8fafc;
}

.chat-message-content :deep(table tr:nth-child(odd)) {
background-color: #fff;
}

/* 最后一行去掉底部边框 */
.chat-message-content :deep(table tr:last-child td) {
border-bottom: none;
}

/* 行悬停效果 */
.chat-message-content :deep(table tbody tr:hover) {
background-color: #e2e8f0;
transition: background-color 0.2s ease;
}

/* 表头第一列和第一行特殊处理 */
.chat-message-content :deep(table th:first-child),
.chat-message-content :deep(table td:first-child) {
padding-left: 1rem;
}

.chat-message-content :deep(table th:last-child),
.chat-message-content :deep(table td:last-child) {
padding-right: 1rem;
}

.chat-message-content :deep(hr) {
border: none;
border-top: 1px solid #e2e8f0;
margin: 1rem 0;
}

.chat-message-content :deep(.custom-code-block) {
  position: relative;
  background-color: #f8fafc; 
  border-radius:0.5rem;
  margin: 1rem 0;
  width: 100%;
}

.chat-message-content :deep(.code-header) {
  display: flex;
  position: sticky;
  top: -1rem;
  z-index: 10;
  justify-content: space-between;
  background-color: #e2e8f0;
  align-items: center;
  padding: 0.25rem 1rem;
  color: #64748b;
  border-bottom: 1px solid #cbd5e1;
  border-top-left-radius: 0.5rem;
  border-top-right-radius: 0.5rem;
}

.chat-message-content :deep(.code-lang) {
  color: #64748b;
  font-size: 0.875rem;
  line-height: 1.5;
  text-transform: capitalize;
  font-weight: 500;
}

.chat-message-content :deep(.copy-button) {
  background: transparent;
  border: 1px solid #cbd5e1;
  color: #334155;
  padding: 0.125rem 0.5rem;
  border-radius: 0.25rem;
  font-weight: 500;
  cursor: pointer;
  font-size: 0.75rem;
  transition: all 0.2s;
}

.chat-message-content :deep(.copy-button:hover) {
  background-color: #cbd5e1;
  border-color: #cbd5e1;
}

.chat-message-content :deep(.copy-button.copied) {
  background-color: #cbd5e1;
  border-color: #94a3b8;
}

.chat-message-content :deep(.code-content) {
  margin: 0;
  padding: 1rem;
  overflow-x: auto;
  font-size: 0.875rem;
  border-bottom-left-radius: 0.5rem;
  border-bottom-right-radius: 0.5rem;
}

.chat-message-content :deep(.code-content code) {
  background: transparent;
  padding: 0;
  color: inherit;
}

/* Visual Studio 浅色主题配色 */
.chat-message-content :deep(.code-content .hljs-comment),
.chat-message-content :deep(.code-content .hljs-quote) {
  color: #16a34a;
  font-style: italic;
}

.chat-message-content :deep(.code-content .hljs-keyword),
.chat-message-content :deep(.code-content .hljs-selector-tag),
.chat-message-content :deep(.code-content .hljs-built_in),
.chat-message-content :deep(.code-content .hljs-name),
.chat-message-content :deep(.code-content .hljs-tag) {
  color: #2563eb;
}

.chat-message-content :deep(.code-content .hljs-string),
.chat-message-content :deep(.code-content .hljs-title),
.chat-message-content :deep(.code-content .hljs-section),
.chat-message-content :deep(.code-content .hljs-attribute),
.chat-message-content :deep(.code-content .hljs-literal),
.chat-message-content :deep(.code-content .hljs-template-tag),
.chat-message-content :deep(.code-content .hljs-template-variable),
.chat-message-content :deep(.code-content .hljs-type),
.chat-message-content :deep(.code-content .hljs-addition) {
  color: #b92f2f;
}

.chat-message-content :deep(.code-content .hljs-number),
.chat-message-content :deep(.code-content .hljs-deletion) {
  color: #147853;
}

.chat-message-content :deep(.code-content .hljs-selector-id),
.chat-message-content :deep(.code-content .hljs-selector-class) {
  color: #be185d;
}

.chat-message-content :deep(.code-content .hljs-meta),
.chat-message-content :deep(.code-content .hljs-subst) {
  color: #64748b;
}

.chat-message-content :deep(.code-content .hljs-emphasis) {
  font-style: italic;
}

.chat-message-content :deep(.code-content .hljs-strong) {
  font-weight: bold;
}

.chat-message-content :deep(.code-content .hljs-link) {
  text-decoration: underline;
}

.chat-message-content :deep(.code-content .hljs-variable),
.chat-message-content :deep(.code-content .hljs-params) {
  color: #0f172a;
}

.chat-message-content :deep(.code-content .hljs-function),
.chat-message-content :deep(.code-content .hljs-title.function_) {
  color: #854d0e;
}

.chat-message-content :deep(.code-content .hljs-class),
.chat-message-content :deep(.code-content .hljs-title.class_) {
  color: #0369a1;
}

.chat-message-content :deep(.code-content .hljs-symbol),
.chat-message-content :deep(.code-content .hljs-property) {
  color: #0451a5;
}

.chat-message-content :deep(.code-content .hljs-regexp) {
  color: #811f3f;
}

.chat-message-content :deep(.code-content .hljs-doctag) {
  color: #147853;
  font-weight: bold;
}

.chat-message-content :deep(.code-content .hljs-attr) {
  color: #ea580c;
}

/* 暗色模式配色 */
@media (prefers-color-scheme: dark) {
  .chat-message-content :deep(.custom-code-block) {
    background-color: #1e293b;
  }

  .chat-message-content :deep(.code-header) {
    background-color: #334155;
    border-bottom: 1px solid #475569;
  }

  .chat-message-content :deep(.code-lang) {
    color: #94a3b8;
  }

  .chat-message-content :deep(.copy-button) {
    border: 1px solid #475569;
    color: #cbd5e1;
  }

  .chat-message-content :deep(.copy-button:hover) {
    background-color: #475569;
    border-color: #475569;
  }

  .chat-message-content :deep(.copy-button.copied) {
    background-color: #475569;
    border-color: #64748b;
  }

  .chat-message-content :deep(.code-content) {
    background-color: #1e293b;
    color: #e2e8f0;
  }

  /* 暗色模式代码高亮配色 */
  .chat-message-content :deep(.code-content .hljs-comment),
  .chat-message-content :deep(.code-content .hljs-quote) {
    color: #84cc16;
    font-style: italic;
  }

  .chat-message-content :deep(.code-content .hljs-keyword),
  .chat-message-content :deep(.code-content .hljs-selector-tag),
  .chat-message-content :deep(.code-content .hljs-built_in),
  .chat-message-content :deep(.code-content .hljs-name),
  .chat-message-content :deep(.code-content .hljs-tag) {
    color: #60a5fa;
  }

  .chat-message-content :deep(.code-content .hljs-string),
  .chat-message-content :deep(.code-content .hljs-title),
  .chat-message-content :deep(.code-content .hljs-section),
  .chat-message-content :deep(.code-content .hljs-attribute),
  .chat-message-content :deep(.code-content .hljs-literal),
  .chat-message-content :deep(.code-content .hljs-template-tag),
  .chat-message-content :deep(.code-content .hljs-template-variable),
  .chat-message-content :deep(.code-content .hljs-type),
  .chat-message-content :deep(.code-content .hljs-addition) {
    color: #f87171;
  }

  .chat-message-content :deep(.code-content .hljs-number),
  .chat-message-content :deep(.code-content .hljs-deletion) {
    color: #34d399;
  }

  .chat-message-content :deep(.code-content .hljs-selector-id),
  .chat-message-content :deep(.code-content .hljs-selector-class) {
    color: #f472b6;
  }

  .chat-message-content :deep(.code-content .hljs-meta),
  .chat-message-content :deep(.code-content .hljs-subst) {
    color: #94a3b8;
  }

  .chat-message-content :deep(.code-content .hljs-variable),
  .chat-message-content :deep(.code-content .hljs-params) {
    color: #cbd5e1;
  }

  .chat-message-content :deep(.code-content .hljs-function),
  .chat-message-content :deep(.code-content .hljs-title.function_) {
    color: #fbbf24;
  }

  .chat-message-content :deep(.code-content .hljs-class),
  .chat-message-content :deep(.code-content .hljs-title.class_) {
    color: #7dd3fc;
  }

  .chat-message-content :deep(.code-content .hljs-symbol),
  .chat-message-content :deep(.code-content .hljs-property) {
    color: #93c5fd;
  }

  .chat-message-content :deep(.code-content .hljs-regexp) {
    color: #fb7185;
  }

  .chat-message-content :deep(.code-content .hljs-doctag) {
    color: #34d399;
    font-weight: bold;
  }

  .chat-message-content :deep(.code-content .hljs-attr) {
    color: #fb923c;
  }

  .chat-message-content :deep(.code-content .hljs-bullet){
    color: #fb923c;
  }
}

</style>