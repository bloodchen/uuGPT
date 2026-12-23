<template>
  <main :class="['min-h-screen flex flex-col full-width', isDark ? 'home-dark text-white' : 'home-light text-slate-900']">
    <!-- 顶部导航 -->
    <header
      :class="[
        'sticky top-0 z-50 w-full backdrop-blur-xl border-b transition-colors duration-300',
        isDark
          ? 'bg-black/5 border-white/10'
          : 'bg-white/80 border-[rgba(14,165,233,0.25)] shadow-[0_12px_32px_rgba(15,118,110,0.08)]'
      ]"
    >
      <div class="container mx-auto px-4 sm:px-6 lg:px-8 py-3 md:py-4 flex items-center justify-between max-w-7xl">
        <!-- Logo / 项目名 -->
        <div class="flex items-center">
          <a href="/?index=1" class="text-2xl font-extrabold text-primary flex items-center">
            <img class="w-10 h-10 mr-2 inline-block" src="/uugpt_favicon_128.webp" alt="uuGPT icon"> 
            <span :class="isDark ? 'text-white' : 'text-slate-900'">uuGPT</span>
          </a>
        </div>
  
        <!-- 菜单 (桌面端) -->
        <nav :class="['hidden md:flex space-x-6', isDark ? '' : 'text-slate-600']">
          <a href="/chat" target="_blank" :class="navLinkClasses">
            {{ $t('home.nav.chat') }}
          </a>
          <a href="/?index=1#features" :class="navLinkClasses">
            {{ $t('home.nav.features') }}
          </a>
          <a href="/pricing" target="_blank" :class="navLinkClasses">
            {{ $t('home.nav.pricing') }}
          </a>
          <a href="/?index=1#reviews" :class="navLinkClasses">
            {{ $t('home.nav.reviews') }}
          </a>
        </nav>
  
        <!-- 登录 / 注册 / 个人中心 -->
        <div v-if="isLogin">
          <a
            href="/chat"
            :class="avatarLinkClasses"
          >
            <UserAvatar class="w-8 h-8" :avatar-url="userAvatar" :email="userEmail"/>
          </a>
        </div>
        <div v-else>
          <button
            type="button"
            @click.prevent="handleLogin"
            class="neon-solid inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-sm font-medium transition text-white shadow-lg"
          >
            {{ $t('home.nav.login') }}
          </button>
        </div>
      </div>
    </header>

    <!-- 主要内容区域 -->
    <div class="flex-1">
      <slot />
    </div>
  
    <!-- 页脚（深色背景） -->
    <footer
      :class="[
        'w-full pt-12 pb-6 mt-auto transition-colors duration-300',
        isDark ? 'bg-gray-800 text-white' : 'bg-white text-slate-900 border-t border-[rgba(14,165,233,0.15)]'
      ]"
    >
      <div class="container mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row justify-between max-w-7xl">
        <!-- Logo + 版权信息 -->
        <div>
          <h3 class="text-xl font-extrabold">
            <a href="/?index=1" class="text-2xl font-extrabold text-primary flex items-center">
              <img class="w-10 h-10 mr-2 inline-block" src="/uugpt_favicon_128.webp" alt="uuGPT icon"> 
              <span>uuGPT</span>
            </a>
          </h3>
          <p :class="['text-sm mt-2', isDark ? 'text-white/70' : 'text-slate-500']">
            {{ $t('home.footer.copyright') }}
          </p>
        </div>
  
        <!-- 其它链接 -->
        <div class="flex flex-col md:flex-row gap-2 md:gap-6 mt-6 md:mt-0">
          <a
            href="/changelog"
            :class="['text-sm transition-colors', isDark ? 'text-white/70 hover:text-white' : 'text-slate-600 hover:text-teal-600']"
          >
            {{ $t('home.footer.changelog') }}
          </a>
          <a
            href="/terms"
            :class="['text-sm transition-colors', isDark ? 'text-white/70 hover:text-white' : 'text-slate-600 hover:text-teal-600']"
          >
            {{ $t('home.footer.terms') }}
          </a>
          <a
            href="/privacy"
            :class="['text-sm transition-colors', isDark ? 'text-white/70 hover:text-white' : 'text-slate-600 hover:text-teal-600']"
          >
            {{ $t('home.footer.privacy') }}
          </a>
        </div>
      </div>

      <div :class="['text-xs mt-4 px-4', isDark ? 'text-gray-800' : 'text-white']">
        {{ $t('home.footer.seoText') }}
      </div>
    </footer>
  </main>
</template>

<script setup>
import { ref, computed, onMounted, onBeforeUnmount, provide } from 'vue'
import { useI18n } from 'vue-i18n'
import UserAvatar from '@/components/common/UserAvatar.vue'
import { useGlobalParamentStore } from '@/stores/globalParamentStores'
import { useUserStore } from '@/stores/userStores'
import { storeToRefs } from 'pinia'
import { userLogin } from '@/manages/userManager'

const { t } = useI18n()
const globalParamentStore = useGlobalParamentStore()
const userStore = useUserStore()
const { isLogin } = storeToRefs(globalParamentStore)
const { userEmail, userAvatar } = storeToRefs(userStore)

// 导入主题工具函数
import { getCurrentTheme, getSystemTheme } from '@/utils/themeUtils'

// 获取当前主题（优先使用保存的偏好，否则使用系统主题）
const isDark = ref(getCurrentTheme())

// 提供主题状态给子组件
provide('isDark', isDark)

const navLinkClasses = computed(() =>
  isDark.value
    ? 'transition-colors text-white/80 hover:text-white'
    : 'transition-colors text-slate-600 hover:text-teal-600'
)

const avatarLinkClasses = computed(() =>
  isDark.value
    ? 'text-sm font-medium text-white hover:text-white transition-colors'
    : 'text-sm font-medium text-teal-700 hover:text-teal-600 transition-colors'
)

const handleLogin = () => {
  userLogin()
}

onMounted(() => {
  // 监听系统主题变化（仅在用户未手动设置主题时生效）
  if (typeof window !== 'undefined' && window.matchMedia) {
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)')
    const handleThemeChange = (e) => {
      // 只有在没有保存的主题偏好时才跟随系统主题
      const stored = localStorage.getItem('uugpt_theme_preference')
      if (stored === null) {
        isDark.value = e.matches
      }
    }
    
    // 现代浏览器
    if (mediaQuery.addEventListener) {
      mediaQuery.addEventListener('change', handleThemeChange)
    } else {
      // 兼容旧浏览器
      mediaQuery.addListener(handleThemeChange)
    }
  }
  
  // 监听其他页面的主题变化（通过自定义事件）
  const handleThemeChanged = (event) => {
    isDark.value = event.detail.isDark
  }
  window.addEventListener('theme-changed', handleThemeChanged)
  
  // 清理事件监听器
  onBeforeUnmount(() => {
    window.removeEventListener('theme-changed', handleThemeChanged)
  })
})
</script>

<style scoped>
/* 字体配置：Inter (英文) + Noto Sans SC (中文) + 系统字体回退 */
.home-dark,
.home-light {
  font-family: 'Inter', 'Noto Sans SC', -apple-system, BlinkMacSystemFont, 'Segoe UI', 'PingFang SC', 'Hiragino Sans GB', 'Microsoft YaHei', 'Helvetica Neue', Helvetica, Arial, sans-serif;
  font-feature-settings: 'kern' 1, 'liga' 1;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
}

/* 深色主题基底 + 浅色主题背景 */
.home-dark {
  background: radial-gradient(1200px 600px at 80% -10%, rgba(45, 212, 191, 0.18), transparent 60%),
              radial-gradient(900px 500px at 10% 10%, rgba(34, 211, 238, 0.16), transparent 60%),
              #08141b;
}

.home-light {
  background: radial-gradient(820px 460px at 80% -15%, rgba(56, 189, 248, 0.16), transparent 70%),
              radial-gradient(680px 420px at 12% 12%, rgba(34, 197, 94, 0.12), transparent 65%),
              #f4fbfd;
  color: #0f2533;
}

/* 霓虹实心按钮（CTA） */
.neon-solid {
  background: linear-gradient(135deg, #08a2be 0%, #41d0bd 100%);
  box-shadow:
    0 10px 30px rgba(34, 211, 238, 0.35),
    0 0 40px rgba(45, 212, 191, 0.35);
}
.neon-solid:hover {
  filter: brightness(1.05);
  transform: translateY(-1px);
}
.home-light .neon-solid {
  background: linear-gradient(135deg, rgba(14, 165, 233, 0.9) 0%, rgba(16, 185, 129, 0.9) 100%);
  box-shadow:
    0 14px 36px rgba(14, 165, 233, 0.28),
    0 0 40px rgba(16, 185, 129, 0.28);
}
</style>
