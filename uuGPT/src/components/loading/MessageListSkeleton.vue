<template>
  <div class="flex flex-col h-full overflow-y-auto p-4 md:p-8 bg-white">
    <div class="max-w-3xl mx-auto w-full space-y-6">
      <!-- 用户消息 (右对齐) -->
      <div class="flex justify-end">
        <div class="flex items-start gap-3 w-3/4 max-w-[80%] md:max-w-[70%]">
          <div class="flex-1 space-y-2">
            <!-- 用户头像 -->
            <div class="flex justify-end">
              <div class="w-8 h-8 bg-slate-300 rounded-full"></div>
            </div>
            <!-- 消息气泡 -->
            <div class="bg-slate-100 rounded-2xl p-4 space-y-2">
              <Skeleton :count="1" size="sm" width="full"></Skeleton>
              <Skeleton :count="1" size="sm" width="5/6"></Skeleton>
            </div>
          </div>
        </div>
      </div>

      <!-- AI 消息 (左对齐) -->
      <div class="flex justify-start">
        <div class="flex items-start gap-3 w-11/12">
          <!-- AI 头像 -->
          <div class="w-8 h-8 bg-gray-300 rounded-full flex-shrink-0"></div>
          <div class="flex-1 space-y-2">
            <!-- 用户名 -->
            <Skeleton :count="1" size="sm" width="16"></Skeleton>
            <!-- 消息气泡 -->
            <div class="bg-gray-100 rounded-2xl p-4 space-y-2">
              <Skeleton :count="1" size="sm" width="full"></Skeleton>
              <Skeleton :count="1" size="sm" width="11/12"></Skeleton>
              <div class="h-2"></div>
              <Skeleton :count="2" size="sm" width="full"></Skeleton>
              <Skeleton :count="1" size="sm" width="2/3"></Skeleton>
            </div>
          </div>
        </div>
      </div>

      <!-- 底部空白 -->
      <div class="h-20"></div>
    </div>
  </div>
</template>

<script setup>
// 骨架屏组件
import Skeleton from "./Skeleton.vue";
</script>

<style scoped>
/* 使用通用 Skeleton 组件的样式 */
</style>
