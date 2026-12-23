# AI模型配置说明

用于统一管理不同AI和模型的图标、显示名称等配置信息。

## 文件位置

**public/js/aiModelConfig.js** - 所有AI和模型的配置都在这，方便随时修改。

## 使用方法

### 在Vue组件中

在组件里创建一个辅助函数，从配置中读取AI和模型的显示名称：

```vue
<script setup>
import { 
  IconGpt, IconClaude, IconGemini, IconDeepseek, IconQwen, 
  IconGrok, IconLlama, IconMistral, IconCohere, IconPi,
  IconErnie, IconZhipu, IconBaichuan, IconMoonshot,
  IconDoubao, IconYuanbao,
  IconFavicon 
} from '@/components/icons'

// 图标映射（硬编码在组件里）
const getAiIconComponent = (ai) => {
  const iconMap = {
    'openai': IconGpt,
    'anthropic': IconClaude,
    'google': IconGemini,
    'deepseek': IconDeepseek,
    'qwen': IconQwen,
    'grok': IconGrok,        // 预留图标
    'llama': IconLlama,      // 预留图标
    'mistral': IconMistral,  // 预留图标
    'cohere': IconCohere,    // 预留图标
    'pi': IconPi,            // 预留图标
    'ernie': IconErnie,      // 预留图标(文心一言)
    'zhipu': IconZhipu,      // 预留图标(智谱清言)
    'baichuan': IconBaichuan,// 预留图标(百川)
    'moonshot': IconMoonshot,// 预留图标(Kimi)
    'doubao': IconDoubao,    // 预留图标(豆包)
    'yuanbao': IconYuanbao   // 预留图标(元宝)
  }
  return iconMap[ai?.toLowerCase()] || IconFavicon
}

// 名称映射（从配置读取）
const getAiName = (ai) => {
  const config = window.AIModelConfig?.getAiName?.(ai)
  return config || ai || 'Unknown'
}

const getModelName = (ai, model) => {
  const config = window.AIModelConfig?.getModelName?.(ai, model)
  return config || model || 'Unknown'
}
</script>

<template>
  <component :is="getAiIconComponent('openai')" size="24" />
  <span>{{ getAiName('openai') }} {{ getModelName('openai', 'gpt-4o-mini') }}</span>
</template>
```

或者更简洁的写法：

```vue
<script setup>
import { 
  IconGpt, IconClaude, IconGemini, IconDeepseek, IconQwen,
  IconGrok, IconLlama, IconMistral, IconCohere, IconPi,
  IconErnie, IconZhipu, IconBaichuan, IconMoonshot,
  IconDoubao, IconYuanbao,
  IconFavicon 
} from '@/components/icons'

const iconMap = {
  openai: IconGpt,
  anthropic: IconClaude,
  google: IconGemini,
  deepseek: IconDeepseek,
  qwen: IconQwen,
  grok: IconGrok,
  llama: IconLlama,
  mistral: IconMistral,
  cohere: IconCohere,
  pi: IconPi,
  ernie: IconErnie,
  zhipu: IconZhipu,
  baichuan: IconBaichuan,
  moonshot: IconMoonshot,
  doubao: IconDoubao,
  yuanbao: IconYuanbao
}

const { AIModelConfig } = window
</script>

<template>
  <component :is="iconMap[ai?.toLowerCase()] || IconFavicon" size="24" />
  <span>{{ AIModelConfig?.getAiName?.(ai) || ai }}</span>
</template>
```

### 在纯HTML中使用

```html
<script src="/js/aiModelConfig.js"></script>
<script>
  const config = window.AIModelConfig.getModelConfig('openai', 'gpt-4o-mini')
  console.log(config) 
  // 输出: { aiName: 'GPT', modelName: '4o-mini', iconName: 'IconGpt' }
  
  // 获取AI名称
  console.log(window.AIModelConfig.getAiName('openai')) // 'GPT'
  
  // 获取模型名称
  console.log(window.AIModelConfig.getModelName('openai', 'gpt-4o-mini')) // '4o-mini'
</script>
```

## 支持的AI和模型

| AI | 标识符 | 模型 |
|----|--------|------|
| GPT | openai | gpt-4o-mini, gpt-4.1-mini, gpt-4.1-nano, gpt-4o, gpt-4.1, o1, o1-mini, o3-mini, o3 |
| Claude | anthropic | claude-3.5-haiku, claude-3.5-sonnet, claude-4-sonnet, claude-3.7-sonnet, claude-opus-4, claude-3.7-sonnet:thinking |
| Gemini | google | gemini-2.0-flash-lite-001, gemini-flash-1.5, gemini-2.0-flash-001, gemini-pro-1.5 |
| Deepseek | deepseek | deepseek-chat:free, deepseek-r1:free |
| Qwen | qwen | qwen-plus |

## 预留的AI图标

以下AI已经有图标组件，但尚未在配置中启用：

**海外AI：**
- **Grok** (IconGrok) - xAI的Grok模型
- **Llama** (IconLlama) - Meta的Llama模型
- **Mistral** (IconMistral) - Mistral AI
- **Cohere** (IconCohere) - Cohere
- **Pi** (IconPi) - Inflection AI的Pi助手

**中国AI：**
- **文心一言** (IconErnie) - 百度的ERNIE模型
- **智谱清言** (IconZhipu) - GLM/ChatGLM系列
- **百川** (IconBaichuan) - 百川智能
- **Kimi** (IconMoonshot) - 月之暗面的Moonshot模型
- **豆包** (IconDoubao) - 字节跳动的Doubao模型
- **元宝** (IconYuanbao) - 腾讯的Yuanbao模型

## 添加新的AI或模型

### 如果使用的AI图标已经预留

直接修改 `public/js/aiModelConfig.js` 文件即可：

```javascript
const AI_MODEL_CONFIG = {
  // 添加新的AI（例如启用预留的Grok）
  grok: {
    aiName: 'Grok',
    models: {
      'grok-beta': 'Beta',
      'grok-2': '2'
    }
  }
}

// 同时也要在ICON_MAP中添加
const ICON_MAP = {
  grok: 'IconGrok'  // 对应已预留的图标
}
```

**无需重新打包**，修改后刷新页面即可！

### 如果需要添加全新的AI图标

1. 在 `src/components/icons/iconsModals/` 创建新图标，例如 `IconNewAI.vue`
2. 在 `src/components/icons/index.js` 导出新图标
3. 在Vue组件中导入并添加到 `iconMap`
4. 重新打包项目
5. 然后在 `public/js/aiModelConfig.js` 中添加配置

**提示**：尽可能使用已预留的图标，避免重新打包！

## 可用的函数

```javascript
window.AIModelConfig.getModelConfig(ai, model)  // 获取完整配置
window.AIModelConfig.getAiName(ai)              // 获取AI名称
window.AIModelConfig.getModelName(ai, model)    // 获取模型名称
window.AIModelConfig.getIconName(ai)            // 获取图标名称字符串
window.AIModelConfig.getAllAiProviders()        // 获取所有AI
window.AIModelConfig.getModelsByAi(ai)          // 获取指定AI的模型列表
```

## 设计说明

- **预留图标策略**：在`icons`目录中预先创建常用AI图标，避免频繁重新打包
- **图标映射**：在Vue组件里硬编码，因为Vue组件对象无法放在public文件夹的JS中
- **名称配置**：在public/js/aiModelConfig.js中配置，方便随时修改无需打包
- **分离关注点**：静态组件对象（需打包）vs 可配置的数据（无需打包）

这样做的好处：
- ✅ 使用预留图标时，只需修改public/js配置，**无需重新打包**
- ✅ 减少部署频率，提升开发效率
- ✅ 支持快速上线新的AI模型

就是这么简单！😊