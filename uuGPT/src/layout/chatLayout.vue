<!--
  聊天布局组件 (chatLayout)
  
  功能描述：
  - 聊天应用的主要布局容器，负责整体页面结构和状态管理
  - 包含侧边栏、主聊天区域和全局通知的布局管理
  - 处理用户认证、浏览器签名、聊天数据初始化等核心逻辑
  - 支持加载状态显示和错误处理
  
  主要特性：
  - 布局管理：侧边栏和主聊天区域的布局结构
  - 加载状态：显示骨架屏加载效果
  - 用户认证：处理用户登录状态和认证逻辑
  - 数据初始化：初始化聊天数据和用户信息
  - 浏览器适配：检测浏览器类型和签名
  - 全局通知：错误和成功消息的显示
  - 国际化支持：多语言界面配置
  
  布局结构：
  - 侧边栏：聊天历史和用户功能
  - 主聊天区：聊天对话和输入界面
  - 全局通知：错误和成功消息提示
  
  核心功能：
  - 用户信息获取和认证
  - 聊天数据初始化和同步
  - 浏览器环境检测
  - 全局状态管理
  - 错误处理和用户反馈
  
  使用方式：
  <chatLayout>
    
  </chatLayout>
  
  依赖组件：
  - SiderBar: 侧边栏组件
  - ChatMain: 主聊天组件
  - 各种通知和状态组件
  
  作者：uuGPT团队
  创建时间：2024
-->

<template>
  <div v-if="loading" class="flex h-screen">
    <!-- Sidebar Skeleton -->
    <aside
      class="sidebar-skeleton z-[21] flex shrink-0 overflow-x-hidden max-md:!w-0 w-64 flex-col h-full bg-grey-700"
    >
      <div class="header skeleton"></div>
      <div class="chat-item skeleton"></div>
      <div class="chat-item skeleton"></div>
      <div class="chat-item skeleton"></div>
      <div class="chat-item skeleton"></div>
      <!-- <div class="message-loader"></div> -->
    </aside>

    <!-- Main Chat Skeleton -->
    <div class="main-chat-skeleton">
      <div class="message skeleton mb-5 message-flex-end"></div>
      <div class="message skeleton"></div>
      <div class="message large skeleton"></div>
      <div class="message skeleton"></div>
    </div>
  </div>
  <div v-else>
    <router-view />
  </div>

  <!-- 错误提示 -->
  <!-- 
    在 Vue 中，transition:fly 需要使用 <transition> 组件实现
    这里使用 Vue 的 transition 组件替换 Svelte 的 transition:fly
  -->
  <!-- --recode--: 需要根据实际的 Pinia store 状态来实现通知显示逻辑 -->
  <!--
  <transition name="fly">
    <div
      v-if="globalParamentStore.showError"
      class="z-50 fixed bottom-10 left-1/2 transform -translate-x-1/2 bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded-lg shadow-md transition"
      role="alert"
      style="z-index: 2000"
    >
      <span class="block sm:inline">{{ globalParamentStore.message }}</span>
    </div>
  </transition>

  <transition name="fly">
    <div
      v-if="globalParamentStore.showSuccess"
      class="z-50 fixed bottom-10 left-1/2 transform -translate-x-1/2 bg-green-100 border border-green-400 text-green-700 px-4 py-3 rounded-lg shadow-md"
      role="alert"
      style="z-index: 2000"
    >
      <span class="block sm:inline">{{ globalParamentStore.message }}</span>
    </div>
  </transition>
  -->
</template>

<script setup>
// 导入必要的 Vue 功能
import { onMounted, ref } from 'vue'
// --recode--: 需要确认 browser-signature 是否有对应的 npm 包或需要重新实现
import browserSignature from 'browser-signature'
// --recode--: 需要确认 CSS 文件路径是否正确
// import '@/app.css'
// --recode--: 需要确认 i18n 配置是否需要在 Vue 中重新设置
// import 'i18n.js'
import { useI18n } from 'vue-i18n'
const { locale } = useI18n()

// 导入 Pinia stores
import { useGlobalParamentStores } from '@/stores/globalParamentStores'
import { useChatStore } from '@/stores/chatStores'
import { useUserStore } from '@/stores/userStores'

// --recode--: 需要确认这些管理文件在 Vue 项目中的对应实现
import {
  getUserInfo,
  userLoginForMaxthon
} from '@/manages/userinfoManages'
import { getLimit } from '@/manages/planManages'
import { getShare } from '@/manages/chatManages'

import { getCookieValue, parseHashParams, removeHashParam } from '@/utils/utils'

// 使用 stores
const globalParamentStore = useGlobalParamentStores()
const chatStore = useChatStore()
const userStore = useUserStore()

// 定义响应式数据
const loading = ref(true)

// onMount 在 Vue 中对应 onMounted
onMounted(async () => {
  const urlParams = new URLSearchParams(window.location.search)
  let urlParameter = urlParams.get('mxcallback')
  const signature = browserSignature()
  globalParamentStore.browser_signature = signature
  
  if (getCookieValue('MXTOKEN') != null || urlParameter != null) {
    await userLoginForMaxthon()
  }
  
  await getUserInfo()
  
  let limit = localStorage.getItem('limit') || ''
  if (limit) {
    globalParamentStore.TokenLimit = limit
  } else {
    getLimit().then((res) => {
      if (res !== 1) {
        globalParamentStore.TokenLimit = JSON.stringify(res.result)
        localStorage.setItem('limit', JSON.stringify(res.result))
      }
    })
  }
  
  if (parseHashParams().q) {
    loading.value = false // 设置为已加载
    return
  }
  
  await isShareState()
  
  // --recode--: Vue 中的 store 订阅方式不同，需要重新实现
  /*
  globalParamentStore.isShared.subscribe((v) => {
    if (!v) {
      // 创建当前 URL 的副本
      const url = new URL(window.location.href)
      // 移除 hash 部分
      removeHashParam("share")
      // 更新 URL 而不刷新页面
      window.history.pushState({}, document.title, url)
    }
  })
  */

  loading.value = false // 设置为已加载
})

// 判断是否是分享状态
async function isShareState() {
  // const hash = window.location.hash.substring(1)
  // if (hash == "") {
  //   return
  // }
  // let urlHash = new URLSearchParams(hash)
  // let hashParams = Object.fromEntries(urlHash.entries())
  let hashParams = parseHashParams()
  if (!hashParams.share) {
    return
  }
  
  const shareMessages = hashParams.share
    .split(',')
    .map((item) => item.trim())
    .map((item) => Number(item))
    .filter(Boolean)
    
  if (shareMessages.length == 0) {
    return
  }
  
  await getShare(shareMessages)
}
</script>

<style scoped>
/* @import '@/styles/skeleton.css'; */

/* --recode--: Vue 中全局样式需要在 App.vue 或 main.js 中设置 */
/*
:global(html, body) {
  height: 100%;
}
*/
</style>