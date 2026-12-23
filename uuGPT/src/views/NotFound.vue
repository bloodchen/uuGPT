<template>
  <main :class="['notfound-page min-h-screen flex items-center justify-center px-4 py-8 relative overflow-hidden', isDark ? 'notfound-dark text-white' : 'notfound-light text-slate-900']">
    <!-- 底纹层 -->
    <div class="absolute inset-0 pointer-events-none mesh-overlay opacity-50"></div>
    <div class="absolute inset-0 pointer-events-none grain-layer opacity-15"></div>
    
    <div class="max-w-2xl w-full text-center relative z-10">
      <!-- 主题切换按钮 -->
      <div class="flex justify-end -mt-10 mb-10">
        <button
          class="theme-toggle inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-sm font-medium transition"
          type="button"
          @click="toggleTheme"
        >
          <span class="relative inline-flex h-5 w-9 items-center rounded-full transition">
            <span
              class="absolute h-5 w-9 rounded-full bg-switch-track transition-colors duration-300"
            ></span>
            <span
              class="absolute h-4 w-4 rounded-full bg-switch-thumb shadow-sm transition-all duration-300"
              :class="isDark ? 'translate-x-1' : 'translate-x-4'"
            ></span>
          </span>
          <span class="theme-label">
            {{ isDark ? 'Light' : 'Dark' }}
          </span>
        </button>
      </div>

      <!-- 404 图标 -->
      <div class="mb-8 flex justify-center">
        <Placeholder404 :size="240" :color="isDark ? '#10b981' : '#10b981'" />
      </div>

      <!-- 404 标题 -->
      <h1 
        class="text-4xl md:text-5xl font-bold mb-4"
        :class="isDark ? 'text-white' : 'text-gray-900'"
      >
        {{ $t('notFound.title', { default: '404' }) }}
      </h1>

      <!-- 404 描述 -->
      <p 
        class="text-lg md:text-xl mb-8"
        :class="isDark ? 'text-white/80' : 'text-gray-600'"
      >
        {{ $t('notFound.description', { default: '抱歉，您访问的页面不存在' }) }}
      </p>

      <!-- 操作按钮 -->
      <div class="flex flex-col sm:flex-row gap-3 justify-center">
        <button
          @click="goBack"
          class="flex-1 px-6 py-3 rounded-xl font-semibold text-sm sm:text-base transition-all duration-200 transform hover:scale-[1.02] active:scale-[0.98]"
          :class="[
            isDark
              ? 'bg-white/10 text-white/90 hover:bg-white/15 border border-white/20'
              : 'bg-gray-100 text-gray-700 hover:bg-gray-200 border border-gray-200'
          ]"
        >
          {{ $t('notFound.goBack', { default: '返回上一页' }) }}
        </button>
        <button
          @click="goHome"
          class="flex-1 px-6 py-3 rounded-xl font-semibold text-sm sm:text-base transition-all duration-200 transform hover:scale-[1.02] active:scale-[0.98] inline-flex items-center justify-center gap-2 text-white"
          :class="[
            isDark
              ? 'bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 shadow-lg shadow-emerald-500/30'
              : 'bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 shadow-lg shadow-emerald-500/20'
          ]"
        >
          <span>{{ $t('notFound.backHome', { default: '返回首页' }) }}</span>
        </button>
      </div>
    </div>
  </main>
</template>

<script setup>
import { ref, onMounted, onBeforeUnmount } from 'vue';
import { useRouter } from 'vue-router';
import Placeholder404 from '@/components/icons/placeholders/Placeholder404.vue';
import { getCurrentTheme, saveTheme } from '@/utils/themeUtils';
import { useGlobalParamentStore } from '@/stores/globalParamentStores';
const globalParamentStore = useGlobalParamentStore();
const router = useRouter();

// 获取当前主题（优先使用保存的偏好，否则使用系统主题）
const isDark = ref(getCurrentTheme());

const toggleTheme = () => {
  isDark.value = !isDark.value;
  // 保存主题偏好到 localStorage（saveTheme 内部会触发 theme-changed 事件）
  saveTheme(isDark.value);
};

function goHome() {
  router.push('/');
}

function goBack() {
  router.go(-1);
}

onMounted(() => {
  globalParamentStore.isLoading = false;
  // 监听系统主题变化（仅在用户未手动设置主题时生效）
  if (typeof window !== 'undefined' && window.matchMedia) {
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    const handleThemeChange = (e) => {
      // 只有在没有保存的主题偏好时才跟随系统主题
      const stored = localStorage.getItem('uugpt_theme_preference');
      if (stored === null) {
        isDark.value = e.matches;
      }
    };
    
    // 现代浏览器
    if (mediaQuery.addEventListener) {
      mediaQuery.addEventListener('change', handleThemeChange);
    } else {
      // 兼容旧浏览器
      mediaQuery.addListener(handleThemeChange);
    }
  }
  
  // 监听其他页面的主题变化（通过自定义事件）
  const handleThemeChanged = (event) => {
    isDark.value = event.detail.isDark;
  };
  window.addEventListener('theme-changed', handleThemeChanged);
  
  // 清理事件监听器
  onBeforeUnmount(() => {
    window.removeEventListener('theme-changed', handleThemeChanged);
  });
});
</script>

<style scoped>
/* 字体配置：Inter (英文) + Noto Sans SC (中文) + 系统字体回退 */
.notfound-dark,
.notfound-light {
  font-family: 'Inter', 'Noto Sans SC', -apple-system, BlinkMacSystemFont, 'Segoe UI', 'PingFang SC', 'Hiragino Sans GB', 'Microsoft YaHei', 'Helvetica Neue', Helvetica, Arial, sans-serif;
  font-feature-settings: 'kern' 1, 'liga' 1;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
}

/* 深色主题基底 */
.notfound-dark {
  background: radial-gradient(1200px 600px at 80% -10%, rgba(45, 212, 191, 0.18), transparent 60%),
              radial-gradient(900px 500px at 10% 10%, rgba(34, 211, 238, 0.16), transparent 60%),
              #08141b;
}

/* 浅色主题背景 - 使用 pricing 风格的绿色渐变 */
.notfound-light {
  background: linear-gradient(
    145deg,
    rgba(240, 249, 252, 0.92) 0%,
    rgba(224, 244, 247, 0.94) 45%,
    rgba(211, 240, 239, 0.96) 100%
  );
}

/* 网格底纹 - 浅色模式 */
.notfound-light .mesh-overlay {
  background-image: linear-gradient(rgba(16, 185, 129, 0.12) 1px, transparent 1px),
    linear-gradient(90deg, rgba(16, 185, 129, 0.12) 1px, transparent 1px);
  background-size: 46px 46px, 46px 46px;
  animation: gridDrift 32s linear infinite;
  mix-blend-mode: normal;
}

/* 颗粒纹理 - 浅色模式 */
.notfound-light .grain-layer {
  background-image: radial-gradient(rgba(16, 185, 129, 0.08) 1px, transparent 1px);
  background-size: 14px 14px;
  mix-blend-mode: multiply;
}

/* 网格底纹 - 深色模式 */
.notfound-dark .mesh-overlay {
  background-image: linear-gradient(rgba(255, 255, 255, 0.08) 1px, transparent 1px),
    linear-gradient(90deg, rgba(255, 255, 255, 0.08) 1px, transparent 1px);
  background-size: 42px 42px, 42px 42px;
  animation: gridDrift 28s linear infinite;
}

/* 颗粒纹理 - 深色模式 */
.notfound-dark .grain-layer {
  background-image: radial-gradient(rgba(255, 255, 255, 0.05) 1px, transparent 1px);
  background-size: 12px 12px;
  mix-blend-mode: soft-light;
}

/* 网格漂移动画 */
@keyframes gridDrift {
  0% {
    transform: translate(0, 0);
  }
  100% {
    transform: translate(46px, 46px);
  }
}

/* 主题切换按钮样式 */
.theme-toggle {
  background: rgba(255, 255, 255, 0.1);
  backdrop-filter: blur(10px);
  border: 1px solid rgba(255, 255, 255, 0.2);
}

.notfound-light .theme-toggle {
  background: rgba(255, 255, 255, 0.8);
  border: 1px solid rgba(14, 165, 233, 0.2);
}

.bg-switch-track {
  background-color: rgba(255, 255, 255, 0.2);
}

.notfound-light .bg-switch-track {
  background-color: rgba(14, 165, 233, 0.2);
}

.bg-switch-thumb {
  background-color: #ffffff;
}

.theme-label {
  color: inherit;
}

</style>

