# uuGPT - 多模型AI助手应用

本目录是团队公用仓库中的 Vue 源码。仓库根目录的 `dist/` 是线上打包结果，`test/` 是测试版打包结果。

<div align="center">
  <img src="public/uugpt_favicon_512.png" alt="uuGPT Logo" width="120" height="120">
  <h3>🚀 智能对话 · 多模型支持 · 云端同步</h3>
</div>

## 📖 项目简介

uuGPT是一个基于Vue 3的现代化AI聊天应用，支持多种AI模型（GPT、Claude、Gemini、Deepseek、Qwen等），为用户提供智能对话、代码生成、文档分析等AI服务。应用采用响应式设计，支持多语言界面，并提供完整的用户认证和套餐管理系统。

## ✨ 主要特性

### 🤖 AI模型支持
- **多模型集成**：支持GPT、Claude、Gemini、Deepseek、Qwen等主流AI模型
- **智能切换**：用户可根据需求选择不同的AI模型和价格层级
- **实时对话**：流畅的聊天体验，支持流式响应

### 💬 聊天功能
- **智能对话**：自然语言交互，支持上下文理解
- **代码高亮**：支持多种编程语言的语法高亮显示
- **Markdown渲染**：完整的Markdown内容支持
- **文件上传**：支持PDF、图片等多种文件格式
- **聊天历史**：云端存储，多设备同步

### 🎨 用户体验
- **响应式设计**：完美适配桌面端和移动端
- **多语言支持**：支持21种语言界面
- **主题系统**：明暗主题切换，个性化定制
- **快捷键支持**：自定义发送和换行快捷键

### 🔐 用户系统
- **多种登录方式**：邮箱、Google、Maxthon浏览器登录
- **套餐管理**：灵活的付费模式，按需选择
- **数据安全**：端到端加密，隐私保护
- **云端同步**：多设备数据同步

### 📱 分享功能
- **聊天分享**：生成分享链接，与他人共享对话
- **图片导出**：将聊天内容转换为精美图片
- **社交媒体**：支持微信、X等平台分享

## 🛠️ 技术栈

### 前端框架
- **Vue 3** - 渐进式JavaScript框架
- **Composition API** - 现代化的组件开发方式
- **Vite** - 快速的构建工具
- **Tailwind CSS** - 实用优先的CSS框架

### 状态管理
- **Pinia** - Vue 3官方推荐的状态管理库
- **响应式数据** - 实时数据同步和更新

### 国际化
- **Vue I18n** - 多语言国际化支持
- **21种语言** - 覆盖全球主要语言

### 样式系统
- **CSS3** - 现代CSS特性
- **CSS变量** - 主题色彩系统
- **响应式设计** - 移动端优先的设计理念

### 构建工具
- **Vite** - 快速的开发服务器和构建工具
- **ESLint** - 代码质量检查
- **PostCSS** - CSS后处理器

## 📁 项目结构

```
uuGPT/
├── public/                 # 静态资源文件
│   ├── favicon.ico        # 网站图标
│   ├── manifest.json      # PWA配置文件
│   └── service-worker.js  # 服务工作者
├── src/                   # 源代码目录
│   ├── assets/           # 资源文件
│   │   ├── home/         # 首页相关图片
│   │   ├── login/        # 登录相关图标
│   │   └── pricing/      # 定价相关图标
│   ├── components/       # Vue组件
│   │   ├── AIModelSelector.vue    # AI模型选择器
│   │   ├── ChatMain.vue          # 聊天主界面
│   │   ├── ChatMessage.vue       # 聊天消息组件
│   │   ├── Login.vue             # 用户登录组件
│   │   ├── SiderBar.vue          # 侧边栏组件
│   │   └── ...                   # 其他组件
│   ├── layout/           # 布局组件
│   │   ├── chatLayout.vue        # 聊天页面布局
│   │   └── homeLayout.vue        # 首页布局
│   ├── views/            # 页面组件
│   │   └── home.vue             # 首页
│   ├── stores/           # Pinia状态管理
│   │   ├── chatStores.js        # 聊天状态管理
│   │   ├── userStores.js        # 用户状态管理
│   │   └── globalParamentStores.js # 全局参数管理
│   ├── services/         # API服务
│   │   ├── chatServices.js      # 聊天相关API
│   │   ├── usersServices.js     # 用户相关API
│   │   └── uuAIServices.js      # AI服务API
│   ├── manages/          # 业务逻辑管理
│   │   ├── chatManages.js       # 聊天业务逻辑
│   │   ├── messageManages.js    # 消息业务逻辑
│   │   └── userinfoManages.js   # 用户信息管理
│   ├── utils/            # 工具函数
│   │   └── generalUtils.js      # 通用工具函数
│   ├── styles/           # 样式文件
│   │   ├── styles.css           # 全局样式
│   │   ├── skeleton.css         # 骨架屏样式
│   │   └── settings.css         # 设置页面样式
│   ├── locales/          # 国际化文件
│   │   ├── zh.json              # 中文语言包
│   │   ├── en.json              # 英文语言包
│   │   └── ...                  # 其他语言包
│   ├── router/           # 路由配置
│   │   └── index.js             # 路由定义
│   ├── i18n/             # 国际化配置
│   │   └── index.js             # i18n配置
│   ├── App.vue           # 根组件
│   └── main.js           # 应用入口
├── package.json          # 项目依赖配置
├── vite.config.js        # Vite构建配置
└── README.md             # 项目说明文档
```

## 🚀 快速开始

### 环境要求
- **Node.js** >= 16.0.0
- **npm** >= 8.0.0 或 **pnpm** >= 7.0.0

### 安装依赖
```bash
# 使用 npm
npm install

# 或使用 pnpm（推荐）
pnpm install
```

### 环境变量
```bash
# 复制示例文件后按需修改
copy .env.example .env
copy .env.development.example .env.development
```

### 开发环境
本地开发默认使用 HTTPS，并读取 `ssl/_wildcard.uugpt.com-key.pem` 与 `ssl/_wildcard.uugpt.com.pem`。证书目录已被 git 忽略，需要自行放到本目录的 `ssl/` 下。

如果只是临时用 HTTP 排错：

```bash
# Windows PowerShell
$env:VITE_DEV_HTTP="true"; npm run dev
```

```bash
# 启动开发服务器
npm run dev
# 或
pnpm dev

# 默认地址：https://test.uugpt.com:3000
```

### 生产构建
```bash
# 构建生产版本（产物在 dist/：index.html、assets/、从 public/ 复制的静态文件等）
npm run build
# 或
pnpm build

# 本地预览 dist（默认读取 dist/）
npm run preview
# 或
pnpm preview
```

## 🌐 部署说明

### 静态部署
构建完成后将 **`dist/` 目录下的全部内容**上传到站点根目录（或与你配置的 `base` 一致的路径），**必须包含整个 `assets/`**，否则浏览器加载 JS 时若被服务器用 `index.html` 兜底，会出现 “MIME type text/html” 与白屏。Nginx 等可参考：先 `try_files` 命中真实静态文件，再回退到 `index.html`。

项目构建后生成静态文件，可部署到任何静态文件服务器：
- **Nginx** - 高性能Web服务器
- **Apache** - 通用Web服务器
- **Vercel** - 现代化部署平台
- **Netlify** - 静态网站托管

### 环境变量配置
以 `.env.example` 和 `.env.development.example` 为准，复制成 `.env`、`.env.development` 后再改。不要把本地 `.env` 提交进仓库。

## 🔧 开发指南

### 代码规范
- 使用 **ESLint** 进行代码质量检查
- 遵循 **Vue 3** 官方风格指南
- 组件命名采用 **PascalCase**
- 文件命名采用 **kebab-case**

### 组件开发
```vue
<!-- 组件示例 -->
<template>
  <div class="component-name">
    <!-- 组件内容 -->
  </div>
</template>

<script setup>
// 使用 Composition API
import { ref, onMounted } from 'vue'

// 组件逻辑
const data = ref(null)

onMounted(() => {
  // 初始化逻辑
})
</script>

<style scoped>
/* 组件样式 */
</style>
```

### 状态管理
```javascript
// stores/exampleStore.js
import { defineStore } from 'pinia'

export const useExampleStore = defineStore('example', {
  state: () => ({
    data: null
  }),
  actions: {
    async fetchData() {
      // 异步操作
    }
  }
})
```

## 📱 功能模块

### 聊天系统
- **实时对话**：支持流式响应，实时显示AI回复
- **上下文管理**：智能维护对话上下文
- **消息编辑**：支持消息修改和重新生成
- **代码执行**：支持代码块的高亮和执行

### 文件管理
- **多格式支持**：PDF、图片、文档等格式
- **智能解析**：AI自动分析文件内容
- **云端存储**：安全可靠的文件存储
- **分享功能**：支持文件内容分享

### 用户管理
- **账户系统**：完整的用户注册和登录
- **权限控制**：基于角色的访问控制
- **数据同步**：多设备数据实时同步
- **隐私保护**：端到端数据加密

## 🌍 国际化支持

项目支持21种语言，包括：
- 中文（简体/繁体）
- 英语
- 日语
- 韩语
- 法语
- 德语
- 西班牙语
- 俄语
- 阿拉伯语
- 印地语
- 泰语
- 越南语
- 土耳其语
- 波兰语
- 荷兰语
- 瑞典语
- 芬兰语
- 挪威语
- 丹麦语
- 葡萄牙语
- 意大利语

## 🔒 安全特性

- **数据加密**：端到端数据加密传输
- **身份验证**：多种登录方式，安全可靠
- **权限控制**：细粒度的访问权限管理
- **隐私保护**：用户数据隐私保护机制

## 📊 性能优化

- **代码分割**：按需加载，减少初始包大小
- **懒加载**：图片和组件的懒加载
- **缓存策略**：智能缓存，提升用户体验
- **CDN加速**：全球CDN节点，快速访问

## 🤝 贡献指南

我们欢迎所有形式的贡献！请查看以下指南：

### 提交Issue
- 使用清晰的标题描述问题
- 提供详细的复现步骤
- 附上相关的截图或日志

### 提交PR
- Fork项目并创建功能分支
- 遵循代码规范和提交规范
- 添加必要的测试和文档

### 开发环境设置
```bash
# 克隆团队公用仓库后进入源码目录
git clone https://github.com/bloodchen/uuGPT.git
cd uuGPT/uuGPT

# 准备环境变量
copy .env.example .env
copy .env.development.example .env.development

# 安装依赖
pnpm install

# 启动开发服务器
pnpm dev
```

## 📄 许可证

本项目采用 [MIT License](LICENSE) 许可证。

## 📞 联系我们

- **项目主页**：https://uugpt.com
- **问题反馈**：https://github.com/bloodchen/uuGPT/issues
- **邮箱联系**：support@uugpt.com
- **微信客服**：uugpt_support

## 🙏 致谢

感谢所有为这个项目做出贡献的开发者和用户！

---

<div align="center">
  <p>Made with ❤️ by uuGPT Team</p>
  <p>如果这个项目对您有帮助，请给我们一个 ⭐️</p>
</div>
