<template>
  <div :class="['min-h-screen py-16', isDark ? 'pricing-skeleton-dark' : 'pricing-skeleton-light']">
    <div class="container mx-auto px-4 sm:px-6 lg:px-8 max-w-7xl">
      <!-- Hero 区域骨架 -->
      <div class="text-center mb-12 space-y-4 pt-20 pb-12">
        <div :class="['h-12 rounded-lg w-96 mx-auto animate-pulse', isDark ? 'bg-white/10' : 'bg-slate-200']"></div>
        <div :class="['h-6 rounded-lg w-2/3 mx-auto animate-pulse', isDark ? 'bg-white/8' : 'bg-slate-200']"></div>
      </div>
      
      <!-- 价格卡片容器 -->
      <div class="grid md:grid-cols-3 gap-6 md:gap-8 max-w-6xl mx-auto">
        <!-- 价格卡片骨架 -->
        <div
          v-for="i in 3"
          :key="i"
          :class="[
            'rounded-3xl overflow-hidden backdrop-blur-xl transition-all',
            isDark
              ? 'bg-white/[0.06] border border-white/10 shadow-[0_18px_60px_rgba(8,31,38,0.25)]'
              : 'bg-white border border-[rgba(14,165,233,0.2)] shadow-[0_18px_60px_rgba(15,118,110,0.08)]'
          ]"
        >
          <!-- 卡片头部 -->
          <div
            :class="[
              'px-6 py-8 space-y-3',
              isDark
                ? 'bg-gradient-to-br from-emerald-500/20 to-teal-500/20'
                : 'bg-gradient-to-br from-emerald-50 to-teal-50'
            ]"
          >
            <!-- 计划名称 -->
            <div :class="['h-8 rounded-lg w-3/4 animate-pulse', isDark ? 'bg-white/20' : 'bg-slate-300']"></div>
            <!-- 价格 -->
            <div class="flex items-baseline gap-2">
              <div :class="['h-12 rounded-lg w-24 animate-pulse', isDark ? 'bg-white/20' : 'bg-slate-300']"></div>
              <div :class="['h-5 rounded-lg w-16 animate-pulse', isDark ? 'bg-white/15' : 'bg-slate-300']"></div>
            </div>
            <!-- 描述 -->
            <div :class="['h-4 rounded-lg w-full animate-pulse', isDark ? 'bg-white/15' : 'bg-slate-300']"></div>
          </div>
          
          <!-- 卡片内容 -->
          <div class="p-6 space-y-6">
            <!-- 按钮 -->
            <div :class="['h-12 rounded-2xl w-full animate-pulse', isDark ? 'bg-white/10' : 'bg-slate-200']"></div>
            
            <!-- 特性列表 -->
            <div class="space-y-4">
              <div v-for="j in 4" :key="j" class="flex items-start gap-3">
                <div :class="['w-5 h-5 rounded mt-0.5 flex-shrink-0 animate-pulse', isDark ? 'bg-white/10' : 'bg-slate-200']"></div>
                <div class="flex-1 space-y-2">
                  <div :class="['h-4 rounded w-full animate-pulse', isDark ? 'bg-white/10' : 'bg-slate-200']"></div>
                  <div
                    v-if="j === 2 || j === 4"
                    :class="['h-4 rounded w-3/4 animate-pulse', isDark ? 'bg-white/8' : 'bg-slate-200']"
                  ></div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      
      <!-- 底部说明 -->
      <div class="mt-12 text-center space-y-2">
        <div :class="['h-5 rounded-lg w-2/3 mx-auto animate-pulse', isDark ? 'bg-white/8' : 'bg-slate-200']"></div>
        <div :class="['h-5 rounded-lg w-1/2 mx-auto animate-pulse', isDark ? 'bg-white/8' : 'bg-slate-200']"></div>
      </div>
    </div>
  </div>
</template>

<script setup>
// 价格页面骨架屏组件
// 用于在加载价格页面时显示占位符效果

defineProps({
  isDark: {
    type: Boolean,
    default: true
  }
})
</script>

<style scoped>
.pricing-skeleton-dark {
  background: radial-gradient(900px 480px at 80% -20%, rgba(16, 185, 129, 0.22), transparent 60%),
              radial-gradient(720px 420px at 12% 8%, rgba(6, 182, 212, 0.18), transparent 58%),
              #071219;
}

.pricing-skeleton-light {
  background: radial-gradient(820px 460px at 80% -15%, rgba(56, 189, 248, 0.12), transparent 70%),
              radial-gradient(680px 420px at 12% 12%, rgba(34, 197, 94, 0.08), transparent 65%),
              #f4fbfd;
}
</style>

