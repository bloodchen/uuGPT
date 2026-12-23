# locales 目录说明（中文）

本目录包含多语言本地化资源与法务文档：

- 语言 JSON 文件（如 `zh.json`, `en.json` 等）
  - 仅包含键值对映射，JSON 不支持注释，请勿在文件内加入注释或多余字段。
  - 统一键名规范：使用 `.` 作为命名空间分隔（例如：`app.title`）。
  - 变更流程：新增键 → 同步到所有语言 → 由译者补全 → 代码中引用。

- `docs/` 子目录（Markdown 文件）
  - **更新日志**：以 `src/docs/changelog.*.md` 为唯一来源（`/changelog` 由 `MarkdownContent` 动态加载该路径）。请勿在 `locales/docs` 下再维护副本。
  - `privacy.*.md`：隐私政策（多语言）。法务文档，修改需审批，保持占位符与结构不变。
  - `terms.*.md`：使用条款（多语言）。与英文版保持条款编号与层级一致，更新需双向同步。

## 使用建议
- JSON 不支持注释，说明性文档请写在本 README 或独立文档中。
- 新增文案时优先添加到英文与中文，随后发起多语言补全。
- 删除键名需谨慎，若必须删除，请先全局检索确认无引用。

## 命名规范
- 键名小写、以模块为前缀：`home.hero.title`、`settings.sendKey`。
- 避免在值中硬编码 HTML，必要时使用安全的占位符并在渲染层处理。

## 构建与加载
- 运行时通过 `vue-i18n` 自动加载对应语言包。
- 若新增语言，请同时在 `src/i18n/index.js` 中注册。

---

## 在组件中使用（Vue 3 + vue-i18n）

### 1）模板中使用 `$t`
```vue
<template>
  <h1>{{ $t('home.hero.title') }}</h1>
  <p v-html="$t('home.hero.subtitle', { product: 'uuGPT' })" />
</template>
```

### 2）脚本中使用 `useI18n`
```ts
<script setup>
import { useI18n } from 'vue-i18n'
const { t, locale } = useI18n()

const title = t('home.hero.title')
locale.value = 'zh' // 切换语言
</script>
```

### 3）占位符与参数
- 简单占位：`"greeting": "你好，{name}"` → `t('greeting', { name: 'Tom' })`
- 复数/可变文本：建议在值中使用完整句式并传入变量，避免在代码中拼接。

### 4）带 HTML 的文案
- JSON 中只放纯文本或安全可控的内联标签（如 `<b>`）。
- 需要更复杂结构时，优先在组件内拼装 DOM，而不是在文案中嵌入大量 HTML。
- 如需渲染 HTML，请使用 `v-html` 并确保内容来源安全。

---

## 新增键值的流程
1. 在 `zh.json` 与 `en.json` 同时新增键值作为基准。
2. 将新增键同步到其他语言 JSON，初始值可暂时与英文一致或留空字符串。
3. 创建/更新一条翻译任务，追踪未翻译键（可通过脚本比对键集合）。
4. 代码中引用该键；在未翻译语言下，UI 以英文回退。

### 键名建议
- 模块.区域.字段：如 `settings.language.title`、`chat.input.placeholder`
- 避免语义不清或过长键名，避免直接使用中文做键名。

---

## 语言切换（运行时）
```ts
import { useI18n } from 'vue-i18n'
const { locale } = useI18n()

function changeLang(code: string) {
  locale.value = code // 例如：'zh' | 'en' | 'es' ...
}
```

> 若采用路由级懒加载语言包，注意在切换时动态加载对应 JSON。

---

## 多语言法务文档（docs）维护
- 所有 `privacy.*.md`、`terms.*.md` 的结构、标题层级和占位符（如 `{updateDate}`、`{contactEmail}`）需保持一致。
- **更新日志**仅维护 `src/docs/changelog.{zh,en,es,ru}.md`（与 `package.json` / PWA 资源发版版本一并更新）。
- 若英文版有结构性调整：
  1. 先同步到 `terms.en.md / privacy.en.md`；
  2. 再在其他语言文件中做同样的结构变更；
  3. 最后进行翻译更新；
- 更新日志采用倒序或文件内既定顺序追加，禁止修改历史条目。

---

## 常见问题（FAQ）

- Q：JSON 里能写注释吗？
  - A：不能。注释请写在本 README 或在 PR 说明中说明。

- Q：找不到某个键是在哪个语言包？
  - A：统一在 `zh.json` 与 `en.json` 搜索作为基准；可通过脚本比对键集合，导出差异。

- Q：如何避免遗漏翻译？
  - A：新增键后跑一次“键集合对齐脚本”（可自建 node 脚本），确保所有语言都有该键。

- Q：如何在 SEO 文案中使用多语言？
  - A：建议在页面级通过 `useI18n` 获取文案后写入 `<head>`（如使用 `vueuse/head`）。

---

## 进阶：键集合对齐脚本（思路）
- 读取所有 `*.json` 的键集合，取并集
- 将缺少的键注入到对应语言文件（值用空字符串或英文回退）
- 输出一个报告：每种语言缺少的键列表

> 可配合 CI 在 PR 中运行，阻止未对齐的改动进入主分支。
