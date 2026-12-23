<template>
  <div :class="['min-h-screen flex flex-col', isDark ? 'home-skeleton-dark' : 'home-skeleton-light']">
    <!-- 顶部导航骨架 -->
    <div
      :class="[
        'sticky top-0 z-50 w-full backdrop-blur-xl border-b px-4 py-4',
        isDark
          ? 'bg-black/5 border-white/10'
          : 'bg-white/80 border-[rgba(14,165,233,0.25)] shadow-[0_12px_32px_rgba(15,118,110,0.08)]'
      ]"
    >
      <div class="container mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between max-w-7xl">
        <!-- Logo -->
        <div :class="['w-24 h-10 rounded animate-pulse', isDark ? 'bg-white/10' : 'bg-slate-200']"></div>
        
        <!-- 菜单项 (桌面端) -->
        <div class="hidden md:flex gap-6">
          <div :class="['w-16 h-6 rounded animate-pulse', isDark ? 'bg-white/10' : 'bg-slate-200']"></div>
          <div :class="['w-20 h-6 rounded animate-pulse', isDark ? 'bg-white/10' : 'bg-slate-200']"></div>
          <div :class="['w-16 h-6 rounded animate-pulse', isDark ? 'bg-white/10' : 'bg-slate-200']"></div>
          <div :class="['w-20 h-6 rounded animate-pulse', isDark ? 'bg-white/10' : 'bg-slate-200']"></div>
        </div>
        
        <!-- 登录按钮 -->
        <div :class="['w-20 h-10 rounded animate-pulse', isDark ? 'bg-white/10' : 'bg-slate-200']"></div>
      </div>
    </div>

    <!-- Hero 区域骨架 -->
    <section :class="['relative py-24 overflow-hidden', isDark ? 'hero-skeleton-dark' : 'hero-skeleton-light']">
      <div class="absolute inset-0 pointer-events-none grid-overlay opacity-30"></div>
      <div class="container mx-auto px-4 sm:px-6 lg:px-8 max-w-7xl">
        <div class="max-w-5xl mx-auto text-center space-y-8">
          <!-- 标题 -->
          <div :class="['h-12 rounded-lg w-3/4 mx-auto animate-pulse', isDark ? 'bg-white/15' : 'bg-slate-300']"></div>
          
          <!-- 副标题 -->
          <div class="space-y-2">
            <div :class="['h-6 rounded-lg w-2/3 mx-auto animate-pulse', isDark ? 'bg-white/10' : 'bg-slate-200']"></div>
            <div :class="['h-6 rounded-lg w-3/5 mx-auto animate-pulse', isDark ? 'bg-white/10' : 'bg-slate-200']"></div>
          </div>
          
          <!-- AI 模型图标按钮 -->
          <div class="flex justify-center py-4">
            <div
              :class="[
                'inline-flex items-center rounded-full px-4 py-2 pr-6 animate-pulse',
                isDark ? 'bg-white/10 border border-white/20' : 'bg-white/80 border border-slate-200'
              ]"
            >
              <div class="flex -space-x-2 mr-4">
                <div :class="['w-10 h-10 rounded-full', isDark ? 'bg-white/10' : 'bg-slate-200']"></div>
                <div :class="['w-10 h-10 rounded-full', isDark ? 'bg-white/10' : 'bg-slate-200']"></div>
                <div :class="['w-10 h-10 rounded-full', isDark ? 'bg-white/10' : 'bg-slate-200']"></div>
              </div>
              <div :class="['h-5 w-24 rounded', isDark ? 'bg-white/10' : 'bg-slate-200']"></div>
            </div>
          </div>
          
          <!-- 统计数字 -->
          <div class="flex gap-6 justify-center mt-10">
            <div class="flex-1 min-w-[8rem]">
              <div :class="['h-8 rounded w-20 mx-auto mb-2 animate-pulse', isDark ? 'bg-white/15' : 'bg-slate-300']"></div>
              <div :class="['h-4 rounded w-24 mx-auto animate-pulse', isDark ? 'bg-white/10' : 'bg-slate-200']"></div>
            </div>
            <div class="flex-1 min-w-[8rem]">
              <div :class="['h-8 rounded w-12 mx-auto mb-2 animate-pulse', isDark ? 'bg-white/15' : 'bg-slate-300']"></div>
              <div :class="['h-4 rounded w-20 mx-auto animate-pulse', isDark ? 'bg-white/10' : 'bg-slate-200']"></div>
            </div>
            <div class="flex-1 min-w-[8rem]">
              <div :class="['h-8 rounded w-16 mx-auto mb-2 animate-pulse', isDark ? 'bg-white/15' : 'bg-slate-300']"></div>
              <div :class="['h-4 rounded w-24 mx-auto animate-pulse', isDark ? 'bg-white/10' : 'bg-slate-200']"></div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- 功能特性区域骨架 -->
    <section class="w-full py-16 md:py-20 bg-transparent relative">
      <div class="absolute inset-0 pointer-events-none grid-overlay opacity-10"></div>
      <div class="container mx-auto px-4 sm:px-6 lg:px-8 max-w-7xl">
        <!-- 标题 -->
        <div :class="['h-10 rounded-lg w-64 mx-auto mb-10 animate-pulse', isDark ? 'bg-white/10' : 'bg-slate-200']"></div>
        
        <!-- 功能卡片 -->
        <div class="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6 md:gap-8 xl:gap-10">
          <div
            v-for="i in 6"
            :key="i"
            :class="[
              'p-6 md:p-8 rounded-2xl backdrop-blur-xl transition-all',
              isDark
                ? 'bg-white/[0.06] border border-white/10'
                : 'bg-white border border-[rgba(14,165,233,0.2)]'
            ]"
          >
            <div class="space-y-4 md:space-y-6">
              <!-- 图标 -->
              <div :class="['w-12 h-12 rounded-xl animate-pulse', isDark ? 'bg-white/10' : 'bg-slate-200']"></div>
              <!-- 标题 -->
              <div :class="['h-6 rounded w-3/4 animate-pulse', isDark ? 'bg-white/10' : 'bg-slate-200']"></div>
              <!-- 描述 -->
              <div class="space-y-2">
                <div :class="['h-4 rounded w-full animate-pulse', isDark ? 'bg-white/8' : 'bg-slate-200']"></div>
                <div :class="['h-4 rounded w-full animate-pulse', isDark ? 'bg-white/8' : 'bg-slate-200']"></div>
                <div :class="['h-4 rounded w-5/6 animate-pulse', isDark ? 'bg-white/8' : 'bg-slate-200']"></div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- 用户评价区域骨架 -->
    <section class="w-full py-16 md:py-20 bg-transparent relative">
      <div class="absolute inset-0 pointer-events-none grid-overlay opacity-10"></div>
      <div class="container mx-auto px-4 sm:px-6 lg:px-8 max-w-7xl">
        <!-- 标题 -->
        <div :class="['h-10 rounded-lg w-64 mx-auto mb-10 animate-pulse', isDark ? 'bg-white/10' : 'bg-slate-200']"></div>
        
        <!-- 评价卡片 -->
        <div class="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6 md:gap-8">
          <div
            v-for="i in 3"
            :key="i"
            :class="[
              'p-5 md:p-6 rounded-2xl backdrop-blur-xl',
              isDark
                ? 'bg-white/[0.06] border border-white/10'
                : 'bg-white border border-[rgba(14,165,233,0.2)]'
            ]"
          >
            <!-- 用户头像 -->
            <div class="flex items-center mb-4">
              <div :class="['w-10 h-10 rounded-full mr-3 animate-pulse', isDark ? 'bg-white/10' : 'bg-slate-200']"></div>
              <div class="space-y-2">
                <div :class="['h-5 rounded w-24 animate-pulse', isDark ? 'bg-white/10' : 'bg-slate-200']"></div>
                <div :class="['h-4 rounded w-16 animate-pulse', isDark ? 'bg-white/8' : 'bg-slate-200']"></div>
              </div>
            </div>
            <!-- 评价内容 -->
            <div class="space-y-2">
              <div :class="['h-4 rounded w-full animate-pulse', isDark ? 'bg-white/8' : 'bg-slate-200']"></div>
              <div :class="['h-4 rounded w-full animate-pulse', isDark ? 'bg-white/8' : 'bg-slate-200']"></div>
              <div :class="['h-4 rounded w-4/5 animate-pulse', isDark ? 'bg-white/8' : 'bg-slate-200']"></div>
            </div>
          </div>
        </div>
      </div>
    </section>
  </div>
</template>

<script setup>
// 首页骨架屏组件
// 用于在加载首页时显示占位符效果

defineProps({
  isDark: {
    type: Boolean,
    default: true
  }
})
</script>

<style scoped>
.home-skeleton-dark {
  background: radial-gradient(1200px 600px at 80% -10%, rgba(45, 212, 191, 0.18), transparent 60%),
              radial-gradient(900px 500px at 10% 10%, rgba(34, 211, 238, 0.16), transparent 60%),
              #08141b;
}

.home-skeleton-light {
  background: radial-gradient(820px 460px at 80% -15%, rgba(56, 189, 248, 0.16), transparent 70%),
              radial-gradient(680px 420px at 12% 12%, rgba(34, 197, 94, 0.12), transparent 65%),
              #f4fbfd;
}

.hero-skeleton-dark {
  background: linear-gradient(135deg, #08141b 0%, #0a1c23 40%, #0c2a31 70%, #08141b 100%);
}

.hero-skeleton-light {
  background: linear-gradient(140deg, rgba(240, 249, 252, 0.92) 0%, rgba(224, 244, 247, 0.94) 45%, rgba(211, 240, 239, 0.96) 100%);
}

.grid-overlay {
  background-image:
    linear-gradient(rgba(255,255,255,0.06) 1px, transparent 1px),
    linear-gradient(90deg, rgba(255,255,255,0.06) 1px, transparent 1px);
  background-size: 36px 36px, 36px 36px;
  animation: gridDrift 24s linear infinite;
  mix-blend-mode: screen;
}

@keyframes gridDrift {
  0% { transform: translate3d(0,0,0) scale(1); }
  50% { transform: translate3d(-20px,-12px,0) scale(1.02); }
  100% { transform: translate3d(0,0,0) scale(1); }
}
</style>

