// utils/markdownCustomRenderer.js
import hljs from 'highlight.js'

export function customCodeBlockRenderer(md) {
  // 保存默认的 fence renderer
  const defaultFence = md.renderer.rules.fence || function (tokens, idx, options, env, self) {
    return self.renderToken(tokens, idx, options)
  }

  // 覆盖 fence renderer
  md.renderer.rules.fence = function (tokens, idx, options, env, self) {

    try {
      const token = tokens[idx]
      const info = token.info ? md.utils.unescapeAll(token.info).trim() : ''
      const langName = info.split(/\s+/g)[0] || 'text'
      const code = token.content

      // 使用 highlight.js 进行代码高亮
      let highlightedCode = ''
      if (langName && hljs.getLanguage(langName)) {
        try {
          highlightedCode = hljs.highlight(code, { language: langName }).value
        } catch (err) {
          highlightedCode = md.utils.escapeHtml(code)
        }
      } else {
        // 自动检测语言
        try {
          highlightedCode = hljs.highlightAuto(code).value
        } catch (err) {
          highlightedCode = md.utils.escapeHtml(code)
        }
      }

      // 生成唯一 ID 用于复制功能（基于代码内容和索引，确保稳定性）
      // 使用简单的哈希函数基于代码内容生成稳定的 ID
      let hash = 0
      for (let i = 0; i < code.length; i++) {
        const char = code.charCodeAt(i)
        hash = ((hash << 5) - hash) + char
        hash = hash | 0 // 转换为 32 位整数
      }
      const codeId = `code-${Math.abs(hash)}-${idx}`

      // 返回自定义 HTML 结构
      return `
      <div class="custom-code-block">
        <div class="code-header">
          <span class="code-lang">${langName}</span>
          <button class="copy-button" data-code-id="${codeId}">
            <span class="copy-text">复制</span>
          </button>
        </div>
        <pre class="code-content"><code class="hljs language-${langName}" id="${codeId}">${highlightedCode}</code></pre>
      </div>
    `
    } catch (e) {
      // Markdown render error
      return defaultFence(tokens, idx, options, env, self);
    }
  }

}