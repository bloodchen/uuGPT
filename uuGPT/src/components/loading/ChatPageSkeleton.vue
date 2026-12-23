<template>
  <div class="flex w-full h-full bg-white">
    <!-- 侧边栏骨架屏 (仅在 PC 端显示) -->
    <aside class="hidden lg:flex flex-col w-64 bg-gray-50 border-r border-gray-200 h-full flex-shrink-0">
      <!-- 侧边栏头部 -->
      <div class="h-14 flex items-center justify-between px-3 border-b border-gray-200/50">
        <!-- 左侧按钮 -->
        <div class="w-9 h-9 bg-gray-200 rounded-md animate-pulse"></div>
        <!-- 右侧按钮组 -->
        <div class="flex gap-2">
          <div class="w-9 h-9 bg-gray-200 rounded-md animate-pulse"></div>
          <div class="w-9 h-9 bg-gray-200 rounded-md animate-pulse"></div>
        </div>
      </div>
      
      <!-- 聊天列表 -->
      <div class="flex-1 p-3 overflow-hidden space-y-4">
        <ChatlistSkeleton />
        <!-- 重复填充以占满侧边栏 -->
        <div class="opacity-60">
           <ChatlistSkeleton />
        </div>
        <div class="opacity-30">
           <ChatlistSkeleton />
        </div>
      </div>
      
      <!-- 侧边栏底部用户信息 -->
      <div class="p-3 border-t border-gray-200">
        <div class="flex items-center gap-3 animate-pulse">
          <div class="w-9 h-9 bg-gray-200 rounded-full shrink-0"></div>
          <div class="flex-1 space-y-2">
            <div class="h-4 bg-gray-200 rounded w-2/3"></div>
            <div class="h-3 bg-gray-200 rounded w-1/3"></div>
          </div>
        </div>
      </div>
    </aside>

    <!-- 主聊天区域骨架屏 -->
    <main class="flex-1 flex flex-col h-full relative overflow-hidden">
      <!-- 顶部导航栏 -->
      <header class="h-14 border-b border-gray-100 flex items-center justify-between px-4 shrink-0 bg-white">
        <!-- 移动端菜单按钮 -->
        <div class="lg:hidden w-8 h-8 bg-gray-100 rounded-md animate-pulse"></div>
        
        <!-- 模型选择器占位 -->
        <div class="mx-auto lg:ml-0 lg:mx-0">
            <div class="flex items-center justify-center lg:justify-start">
                 <div class="w-32 h-8 bg-gray-100 rounded-lg animate-pulse"></div>
            </div>
        </div>
        
        <!-- 右侧功能区 -->
        <div class="flex items-center gap-3">
             <div class="w-8 h-8 bg-gray-100 rounded-full animate-pulse"></div>
        </div>
      </header>

      <!-- 消息列表区域 -->
      <div class="flex-1 overflow-hidden relative">
        <MessageListSkeleton />
      </div>

      <!-- 输入框区域 -->
      <div class="p-4 w-full max-w-3xl mx-auto mb-2">
        <div class="relative w-full">
           <div class="h-12 bg-gray-50 border border-gray-100 rounded-xl w-full animate-pulse"></div>
        </div>
        <div class="mt-2 flex justify-center">
            <div class="h-3 bg-gray-50 rounded w-48 animate-pulse"></div>
        </div>
      </div>
    </main>
  </div>
</template>

<script setup>
import ChatlistSkeleton from './ChatlistSkeleton.vue';
import MessageListSkeleton from './MessageListSkeleton.vue';
</script>

<style scoped>
/* 可以根据需要添加额外的过渡样式 */
</style>
