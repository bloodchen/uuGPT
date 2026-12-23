<!--
  首页布局组件 (homeLayout)
  
  功能描述：
  - 应用首页的主要布局容器，负责首页的整体结构和状态管理
  - 处理国际化初始化、全局通知显示和页面准备状态
  - 支持错误和成功消息的自动显示和隐藏
  - 集成Service Worker注册和PWA安装提示功能
  
  主要特性：
  - 页面准备状态：等待国际化和其他资源加载完成
  - 全局通知：错误和成功消息的显示管理
  - 国际化支持：多语言界面初始化
  - 自动隐藏：通知消息5秒后自动消失
  - PWA支持：Service Worker注册和安装提示
  - 响应式设计：适配不同屏幕尺寸
  
  布局结构：
  - 主要内容区域：通过slot插槽显示页面内容
  - 全局通知：底部居中的错误和成功提示
  - 状态管理：页面准备状态的控制
  
  核心功能：
  - 国际化系统初始化
  - 全局通知状态管理
  - 页面加载状态控制
  - Service Worker注册
  - PWA安装提示处理
  
  使用方式：
  &lt;homeLayout&gt;
    &lt;!-- 首页相关组件内容 --&gt;
  &lt;/homeLayout&gt;
  
  通知类型：
  - 错误通知：红色背景，显示错误信息
  - 成功通知：绿色背景，显示成功信息

-->

<template>
  <div v-if="isReady">
    <router-view />
  </div>

  <!-- 错误提示 -->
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

  <!-- 成功提示 -->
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
</template>

<script setup>
// 导入必要的 Vue 功能
import { onMounted, ref, watch } from 'vue'
// 导入 vue-i18n
import { useI18n } from 'vue-i18n'
const { locale } = useI18n()

// 导入 Pinia stores
import { useGlobalParamentStores } from '@/stores/globalParamentStores'

// 使用 stores
const globalParamentStore = useGlobalParamentStores()


// 定义响应式数据
const isReady = ref(false)

// onMount 在 Vue 中对应 onMounted
onMounted(async () => {
  // await initializeI18n()
  // --recode--: Vue i18n 不需要 waitLocale，但可能需要等待语言包加载
  // await waitLocale()
  isReady.value = true
  
  // --recode--: Service Worker 注册逻辑需要根据实际需求实现
  /*
  window.addEventListener("load",()=>{
    navigator.serviceWorker.register("/service-worker.js",{scope:'/chat'}).then((registration) => {
      // Service Worker registered successfully       
    }).catch(error => {
      // Service Worker registration failed
    });
  });
  */
})

// 监听 showError 状态变化
watch(
  () => globalParamentStore.showError,
  (value) => {
    if (value) {
      setTimeout(() => {
        globalParamentStore.showError = false
        globalParamentStore.message = ""
      }, 5000)
    }
  }
)

// 监听 showSuccess 状态变化
watch(
  () => globalParamentStore.showSuccess,
  (value) => {
    if (value) {
      setTimeout(() => {
        globalParamentStore.showSuccess = false
        globalParamentStore.message = ""
      }, 5000)
    }
  }
)

// --recode--: beforeinstallprompt 事件监听应该在 main.js 或 App.vue 中设置
/*
window.addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault()
  window.self_promp = e
})
*/
</script>

<!-- 
  --recode--: <svelte:head> 中的内容应该放在 index.html 或 App.vue 的 <head> 中
  <link rel="manifest" href="/manifest.json?v=v1.2.0">
  <meta name="theme-color" content="#e5e7eb">
  <link rel="icon" href="/favicon.ico" type="image/x-icon">
-->

<style scoped>
/* @import '../styles/styles.css'; */
/* @import '../styles/skeleton.css'; */
</style>