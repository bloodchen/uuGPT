<template>
    <!-- 整页容器 -->
    <HomeSkeleton v-if="isLoading" :is-dark="isDark" />
    <main v-else :class="['min-h-screen flex flex-col full-width', isDark ? 'home-dark text-white' : 'home-light text-slate-900']">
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
            <a href="/" class="text-2xl font-extrabold text-primary flex items-center">
              <img class="w-10 h-10 mr-2 inline-block" src="/uugpt_favicon_128.webp" alt="uuGPT icon"> 
              <span :class="isDark ? 'text-white' : 'text-slate-900'">uuGPT</span>
            </a>
          </div>
  
          <!-- 菜单 (桌面端) -->
          <nav :class="['hidden md:flex space-x-6', isDark ? '' : 'text-slate-600']">
            <!-- <a :href="globalParamentStore.TestbaseURL + '/chat'" class="hover:text-primary transition-colors">
              {{ $t('home.nav.chat') }}
            </a>
            <a :href="globalParamentStore.TestbaseURL + '#features'" class="hover:text-primary transition-colors">
              {{ $t('home.nav.features') }}
            </a>
            <a :href="globalParamentStore.TestbaseURL + '/pricing'" class="hover:text-primary transition-colors">
              {{ $t('home.nav.pricing') }}
            </a>
            <a :href="globalParamentStore.TestbaseURL + '#reviews'" class="hover:textprimary transition-colors">
              {{ $t('home.nav.reviews') }}
            </a> -->
            <a href="/chat" target="_blank" :class="navLinkClasses">
                {{ $t('home.nav.chat') }}
              </a>
              <a href="#features" :class="navLinkClasses">
                {{ $t('home.nav.features') }}
              </a>
              <a href="/pricing" target="_blank" :class="navLinkClasses">
                {{ $t('home.nav.pricing') }}
              </a>
              <a href="#reviews" :class="navLinkClasses">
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
  
      <!-- Hero Section -->
      <section
        class="relative w-full pt-24 pb-24 hero-tech overflow-hidden"
        style="background-size: cover; background-position: center"
      >
        <!-- 动态网格与霓虹渐变叠层 -->
        <div class="absolute inset-0 pointer-events-none grid-overlay opacity-30"></div>
        <div class="absolute inset-0 pointer-events-none mesh-gradient opacity-60"></div>
        <div class="relative container mx-auto px-4 sm:px-6 lg:px-8 text-center z-20 max-w-7xl">
          <!-- 主题配色切换按钮 -->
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
          <!-- 大标题 + 副标题 -->
          <div class="max-w-5xl mx-auto">
            <h1 :class="['display-title font-bold mb-6 md:mb-8 tracking-tight', isDark ? 'text-white' : 'text-slate-900']">
              {{ $t('home.hero.title') }}
            </h1>
            <!-- 这里可以把多行合并为一个翻译，也可以分拆 -->
            <p :class="['lead mt-3 md:mt-4 block leading-relaxed', isDark ? 'text-white/80' : 'text-slate-600']">
              {{ $t('home.hero.subtitleLine1') }}<br />
              {{ $t('home.hero.subtitleLine2') }}<br />
              {{ $t('home.hero.subtitleLine3') }}
            </p>
          </div>
  
          <!-- 安装 / 使用 按钮 + AI Logos -->
          <div class="flex flex-col items-center gap-8 mb-16 mt-10">
            <!-- <a
              :href="globalParamentStore.TestbaseURL + '/chat'"
              target="_blank"
              rel="noopener noreferrer"
              class="inline-flex items-center bg-white/10 backdrop-blur-md rounded-full p-2 pr-6 hover:bg-white/15 transition-all duration-300 border border-white/20 shadow-lg shadow-black/10"
            > -->
              <a href="/chat" class="neon-btn inline-flex items-center rounded-full px-3 py-2 md:px-4 md:py-2.5 pr-5 md:pr-6 transition-all duration-300">
              <div class="flex -space-x-4 mr-4">
                <!-- GPT Logo -->
                <div
                  class="relative w-9 h-9 z-50 transform hover:-translate-y-1 transition-transform duration-200 hover:z-50"
                >
                  <IconGpt class="w-full h-full object-contain"/>
                </div>
                <!-- Gemini Logo -->
                <div
                  class="relative w-9 h-9 z-40 transform hover:-translate-y-1 transition-transform duration-200 hover:z-50"
                >
                  <IconGemini class="w-full h-full object-contain"/>
                </div>
                <!-- Claude Logo -->
                <div
                  class="relative transform w-9 h-9 z-30 hover:-translate-y-1 transition-transform duration-200 hover:z-50"
                >
                  <IconClaude class="w-full h-full object-contain"/>
                </div>
                <!-- Deepseek Logo -->
                <div
                  class="relative transform w-9 h-9 z-20 hover:-translate-y-1 transition-transform duration-200 hover:z-50"
                >
                  <IconDeepseek class="w-full h-full object-contain"/>
                </div>
                <!-- Qwen Logo -->
                <div
                  class="relative transform p-0.5 w-9 h-9 z-10 hover:-translate-y-1 transition-transform duration-200 hover:z-50"
                >
                  <IconQwen class="w-full h-full object-contain"/>
                </div>
              </div>
              <div :class="['flex items-center gap-2 font-medium pl-1', isDark ? 'text-white' : 'text-slate-900']">
                <span>{{ $t('home.hero.startChatBtn') }}</span>
                <IconArrowRight class="w-5 h-5 transform group-hover:translate-x-1 transition-transform duration-200" />
              </div>
            </a>
          </div>
  
          <!-- Hero 里的数字统计区 -->
          <div class="flex flex-wrap gap-4 md:gap-6 text-center mt-6 md:mt-8">
            <!-- user count example -->
            <div class="flex-1 min-w-[8rem]">
              <div :class="['stat-value font-bold', isDark ? 'text-white' : 'text-slate-900']">2000+</div>
              <div :class="['text-xs md:text-sm mt-1', isDark ? 'text-white/60' : 'text-slate-500']">{{ $t('home.hero.activeUsers') }}</div>
            </div>
            <!-- language count example -->
            <div class="flex-1 min-w-[8rem]">
              <div :class="['stat-value font-bold', isDark ? 'text-white' : 'text-slate-900']">21</div>
              <div :class="['text-xs md:text-sm mt-1', isDark ? 'text-white/60' : 'text-slate-500']">{{ $t('home.hero.supportLangs') }}</div>
            </div>
            <!-- features count example -->
            <div class="flex-1 min-w-[8rem]">
              <div :class="['stat-value font-bold', isDark ? 'text-white' : 'text-slate-900']">
                $4.9
                <span :class="['text-sm md:text-base -mr-2', isDark ? 'text-white/60' : 'text-slate-500']">USD</span>
              </div>
              <div :class="['text-xs md:text-sm mt-1', isDark ? 'text-white/60' : 'text-slate-500']">{{ $t('home.hero.lowestPrice') }}</div>
            </div>
          </div>
        </div>
      </section>
  
      <!-- Why Choose / Features 区域 -->
      <section id="features" class="w-full py-16 md:py-20 bg-transparent relative">
        <div class="absolute inset-0 pointer-events-none grid-overlay opacity-10"></div>
        <div class="container mx-auto px-4 sm:px-6 lg:px-8 max-w-7xl">
          <h2
            :class="['section-title font-bold text-center mb-8 md:mb-12 mt-6 md:mt-10 tracking-tight', isDark ? 'text-white' : 'text-slate-900']"
          >
            {{ $t('home.features.title') }}
          </h2>
  
          <div class="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6 md:gap-8 xl:gap-10 max-w-7xl mx-auto">
            <!-- Feature Card 1: 多模型 -->
            <div
              class="relative group p-6 md:p-8 rounded-2xl glass-card transition-all duration-300 hover:shadow-xl"
            >
              <div
                class="absolute inset-0 rounded-2xl card-glow from-blue-500 to-indigo-500
            opacity-0 group-hover:opacity-100 transition-opacity duration-300"
              ></div>
              <div class="relative space-y-4 md:space-y-6">
                <div class="p-2.5 md:p-3 rounded-xl bg-white/10 w-fit">
                  <!-- 这里可以使用 feature1 等图，也可改成 SVG -->
                  <IconFeature1 class="w-11 h-11 md:w-12 md:h-12"/>
                </div>
                <h3 :class="['text-xl font-semibold', isDark ? 'text-white' : 'text-slate-900']">
                  {{ $t('home.features.multiModel.title') }}
                </h3>
                <p :class="['text-base leading-relaxed', isDark ? 'text-white/70' : 'text-slate-600']">
                  {{ $t('home.features.multiModel.desc') }}
                </p>
              </div>
            </div>
  
            <!-- Feature Card 2: 安全 & 隐私 => 更换锁的SVG图标 -->
            <div
              class="relative group p-6 md:p-8 rounded-2xl glass-card transition-all duration-300 hover:shadow-xl"
            >
              <div
                class="absolute inset-0 rounded-2xl card-glow from-emerald-500 to-teal-500
            opacity-0 group-hover:opacity-100 transition-opacity duration-300"
              ></div>
              <div class="relative space-y-4 md:space-y-6">
                <div class="p-2.5 md:p-3 rounded-xl bg-white/10 w-fit">
                  <IconFeature2 class="w-11 h-11 md:w-12 md:h-12"/>
                </div>
                <h3 :class="['text-xl font-semibold', isDark ? 'text-white' : 'text-slate-900']">
                  {{ $t('home.features.security.title') }}
                </h3>
                <p :class="['text-base leading-relaxed', isDark ? 'text-white/70' : 'text-slate-600']">
                  {{ $t('home.features.security.desc') }}
                </p>
              </div>
            </div>
  
            <!-- Feature Card 3: 灵活付费 + 首月优惠 -->
            <div
              class="relative group p-6 md:p-8 rounded-2xl glass-card transition-all duration-300 hover:shadow-xl"
            >
              <div
                class="absolute inset-0 rounded-2xl card-glow from-purple-500 to-pink-500
            opacity-0 group-hover:opacity-100 transition-opacity duration-300"
              ></div>
              <div class="relative space-y-4 md:space-y-6">
                <div class="p-2.5 md:p-3 rounded-xl bg-white/10 w-fit">
                  <IconFeature3 class="w-11 h-11 md:w-12 md:h-12"/>
                </div>
                <h3 :class="['text-xl font-semibold', isDark ? 'text-white' : 'text-slate-900']">
                  {{ $t('home.features.flexiblePricing.title') }}
                </h3>
                <p :class="['text-base leading-relaxed', isDark ? 'text-white/70' : 'text-slate-600']">
                  {{ $t('home.features.flexiblePricing.desc') }}
                </p>
              </div>
            </div>
  
            <!-- Feature Card 4: 云端存储 -->
            <div
              class="relative group p-6 md:p-8 rounded-2xl glass-card transition-all duration-300 hover:shadow-xl"
            >
              <div
                class="absolute inset-0 rounded-2xl card-glow from-cyan-500 to-blue-500
            opacity-0 group-hover:opacity-100 transition-opacity duration-300"
              ></div>
              <div class="relative space-y-4 md:space-y-6">
                <div class="p-2.5 md:p-3 rounded-xl bg-white/10 w-fit">
                  <IconFeature4 class="w-11 h-11 md:w-12 md:h-12"/>
                </div>
                <h3 :class="['text-xl font-semibold', isDark ? 'text-white' : 'text-slate-900']">
                  {{ $t('home.features.cloudStorage.title') }}
                </h3>
                <p :class="['text-base leading-relaxed', isDark ? 'text-white/70' : 'text-slate-600']">
                  {{ $t('home.features.cloudStorage.desc') }}
                </p>
              </div>
            </div>
  
            <!-- Feature Card 5: 多模态功能 -->
            <div
              class="relative group p-6 md:p-8 rounded-2xl glass-card transition-all duration-300 hover:shadow-xl"
            >
              <div
                class="absolute inset-0 rounded-2xl card-glow from-rose-500 to-orange-500
            opacity-0 group-hover:opacity-100 transition-opacity duration-300"
              ></div>
              <div class="relative space-y-4 md:space-y-6">
                <div class="p-2.5 md:p-3 rounded-xl bg-white/10 w-fit">
                  <IconFeature5 class="w-11 h-11 md:w-12 md:h-12"/>
                </div>
                <h3 :class="['text-xl font-semibold', isDark ? 'text-white' : 'text-slate-900']">
                  {{ $t('home.features.multiModal.title') }}
                </h3>
                <p :class="['text-base leading-relaxed', isDark ? 'text-white/70' : 'text-slate-600']">
                  {{ $t('home.features.multiModal.desc') }}
                </p>
              </div>
            </div>
  
            <!-- Feature Card 6: 智能搜索 -->
            <div
              class="relative group p-6 md:p-8 rounded-2xl glass-card transition-all duration-300 hover:shadow-xl"
            >
              <div
                class="absolute inset-0 rounded-2xl card-glow from-amber-500 to-yellow-500
            opacity-0 group-hover:opacity-100 transition-opacity duration-300"
              ></div>
              <div class="relative space-y-4 md:space-y-6">
                <div class="p-2.5 md:p-3 rounded-xl bg-white/10 w-fit">
                  <IconFeature6 class="w-11 h-11 md:w-12 md:h-12"/>
                </div>
                <h3 :class="['text-xl font-semibold', isDark ? 'text-white' : 'text-slate-900']">
                  {{ $t('home.features.intelligentSearch.title') }}
                </h3>
                <p :class="['text-base leading-relaxed', isDark ? 'text-white/70' : 'text-slate-600']">
                  {{ $t('home.features.intelligentSearch.desc') }}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>
  
      <!-- 用户评价区 -->
      <section id="reviews" class="w-full py-16 md:py-20 bg-transparent relative">
        <div class="absolute inset-0 pointer-events-none grid-overlay opacity-10"></div>
        <div class="container mx-auto px-4 sm:px-6 lg:px-8 max-w-7xl">
          <h2
            :class="['section-title font-bold text-center mb-8 md:mb-10 tracking-tight', isDark ? 'text-white' : 'text-slate-900']"
          >
            {{ $t('home.reviews.title') }}
          </h2>
          <div class="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6 md:gap-8">
            <!-- 评论卡片1 -->
            <div class="glass-card p-5 md:p-6 rounded-2xl shadow-md relative">
              <div class="flex items-center mb-4">
                <img
                  :src="avatar1"
                  alt="用户头像1"
                  :class="['w-10 h-10 rounded-full mr-3 ring-2', isDark ? 'ring-white/20' : 'ring-teal-300/30']"
                />
                <div>
                  <h4 :class="['font-semibold', isDark ? 'text-white' : 'text-slate-900']">
                    {{ $t('home.reviews.reviewer1.name') }}
                  </h4>
                  <span :class="['text-xs', isDark ? 'text-white/60' : 'text-slate-500']">
                    {{ $t('home.reviews.reviewer1.type') }}
                  </span>
                </div>
              </div>
              <p :class="['text-sm leading-relaxed', isDark ? 'text-white/80' : 'text-slate-600']">
                {{ $t('home.reviews.reviewer1.comment') }}
              </p>
            </div>
  
            <!-- 评论卡片2 -->
            <div class="glass-card p-5 md:p-6 rounded-2xl shadow-md relative">
              <div class="flex items-center mb-4">
                <img
                  :src="avatar2"
                  alt="用户头像2"
                  :class="['w-10 h-10 rounded-full mr-3 ring-2', isDark ? 'ring-white/20' : 'ring-teal-300/30']"
                />
                <div>
                  <h4 :class="['font-semibold', isDark ? 'text-white' : 'text-slate-900']">
                    {{ $t('home.reviews.reviewer2.name') }}
                  </h4>
                  <span :class="['text-xs', isDark ? 'text-white/60' : 'text-slate-500']">
                    {{ $t('home.reviews.reviewer2.type') }}
                  </span>
                </div>
              </div>
              <p :class="['text-sm leading-relaxed', isDark ? 'text-white/80' : 'text-slate-600']">
                {{ $t('home.reviews.reviewer2.comment') }}
              </p>
            </div>
  
            <!-- 评论卡片3 -->
            <div class="glass-card p-5 md:p-6 rounded-2xl shadow-md relative">
              <div class="flex items-center mb-4">
                <img
                  :src="avatar3"
                  alt="用户头像3"
                  :class="['w-10 h-10 rounded-full mr-3 ring-2', isDark ? 'ring-white/20' : 'ring-teal-300/30']"
                />
                <div>
                  <h4 :class="['font-semibold', isDark ? 'text-white' : 'text-slate-900']">
                    {{ $t('home.reviews.reviewer3.name') }}
                  </h4>
                  <span :class="['text-xs', isDark ? 'text-white/60' : 'text-slate-500']">
                    {{ $t('home.reviews.reviewer3.type') }}
                  </span>
                </div>
              </div>
              <p :class="['text-sm leading-relaxed', isDark ? 'text-white/80' : 'text-slate-600']">
                {{ $t('home.reviews.reviewer3.comment') }}
              </p>
            </div>
          </div>
        </div>
      </section>
  
      <!-- CTA: 立即体验 -->
      <section
        :class="[
          'w-full py-20 overflow-hidden relative',
          isDark
            ? 'bg-gradient-to-br from-[#052329] via-[#0b3338] to-[#0e7490] text-white'
            : 'bg-gradient-to-br from-[#e4f7ff] via-[#f4fbff] to-[#cdf6eb] text-slate-900'
        ]"
        style="background-size: cover; background-position: center"
      >
        <div class="absolute inset-0 pointer-events-none grid-overlay opacity-10"></div>
        <div class="container mx-auto px-4 sm:px-6 lg:px-8 text-center max-w-7xl">
          <h2 :class="['section-title font-bold mb-4 md:mb-6 tracking-tight', isDark ? 'text-white' : 'text-slate-900']">
            {{ $t('home.cta.title') }}
          </h2>
          <p :class="['lead max-w-2xl mx-auto mb-6 md:mb-8 leading-relaxed', isDark ? 'text-white/80' : 'text-slate-600']">
            {{ $t('home.cta.subtitle') }}
          </p>
          <a href="/chat" :class="['neon-solid inline-block px-7 md:px-8 py-2.5 md:py-3 text-base md:text-lg rounded font-semibold transition-all duration-300', isDark ? 'text-white' : 'text-white']">
            {{ $t('home.cta.buttonText') }}
          </a>
        </div>
      </section>
  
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
              <!-- 如需多语言，可改为 {{ $t('home.footer.logo') }} -->
              <a href="/" class="text-2xl font-extrabold text-primary flex items-center">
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
            <!-- <a
              href="/faq"
              class="text-sm text-white/70 hover:text-white transition-colors"
            >
              {{ $t('home.footer.faq') }}
            </a> -->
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
import { ref, computed, onMounted, onBeforeUnmount } from 'vue'
  import { useI18n } from 'vue-i18n'
  import { IconFeature1, IconFeature2, IconFeature3, IconFeature4, IconFeature5, IconFeature6, 
    IconGemini, IconClaude, IconGpt, IconDeepseek, IconArrowRight, IconQwen
  } from '@/components/icons'
  import UserAvatar from '@/components/common/UserAvatar.vue'
  import avatar1 from '@/assets/home/user1.png'
  import avatar2 from '@/assets/home/user2.png'
  import avatar3 from '@/assets/home/user3.png'
  import HomeSkeleton from '@/components/loading/HomeSkeleton.vue'
  import { useGlobalParamentStore } from '@/stores/globalParamentStores';
  import { useUserStore } from '@/stores/userStores';
  import { storeToRefs } from 'pinia';
  import { userLogin } from '@/manages/userManager';
  import { getCurrentTheme, saveTheme, getSystemTheme } from '@/utils/themeUtils'
  import Cookies from 'js-cookie';
  import { useRouter } from 'vue-router';
  const router = useRouter();
const { t, locale } = useI18n();
  const globalParamentStore = useGlobalParamentStore();
  const userStore = useUserStore();
  const { isLogin, isLoading } = storeToRefs(globalParamentStore);
  const { userEmail, userAvatar } = storeToRefs(userStore);

  // 获取当前主题（优先使用保存的偏好，否则使用系统主题）
  const isDark = ref(getCurrentTheme());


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

  const toggleTheme = () => {
    isDark.value = !isDark.value
    // 保存主题偏好到 localStorage
    saveTheme(isDark.value)
  }

const handleLogin = () => {
  userLogin()
}

  onMounted(() => {
    globalParamentStore.isLoading = false;
    
    let uugpt_ut = Cookies.get('uugpt_ut');
    //有cookie并且没参数
    if(uugpt_ut && !window.location.search){
      router.push('/chat');
      return;
    }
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
  
  /* Hero 动态渐变（轻微移动） */
  .home-dark .hero-tech {
    position: relative;
    background: linear-gradient(135deg, #08141b 0%, #0a1c23 40%, #0c2a31 70%, #08141b 100%);
    animation: gradientShift 12s ease-in-out infinite alternate;
  }
  
  .home-light .hero-tech {
    position: relative;
    background: linear-gradient(140deg, rgba(240, 249, 252, 0.92) 0%, rgba(224, 244, 247, 0.94) 45%, rgba(211, 240, 239, 0.96) 100%);
    animation: gradientShift 12s ease-in-out infinite alternate;
  }
  
  /* 霓虹网格叠层（慢速漂移） */
  .home-dark .grid-overlay {
    background-image:
      linear-gradient(rgba(255,255,255,0.06) 1px, transparent 1px),
      linear-gradient(90deg, rgba(255,255,255,0.06) 1px, transparent 1px);
    background-size: 36px 36px, 36px 36px;
    animation: gridDrift 24s linear infinite;
    mix-blend-mode: screen;
  }
  
  .home-light .grid-overlay {
    background-image:
      linear-gradient(rgba(14, 165, 233, 0.12) 1px, transparent 1px),
      linear-gradient(90deg, rgba(14, 165, 233, 0.12) 1px, transparent 1px);
    background-size: 40px 40px, 40px 40px;
    animation: gridDrift 24s linear infinite;
    mix-blend-mode: normal;
  }
  
  /* 渐变色柔光斑点（网格下方，形成层次） */
  .home-dark .mesh-gradient {
    background:
      radial-gradient(420px 260px at 22% 32%, rgba(6, 182, 212, 0.28), transparent 62%),
      radial-gradient(380px 240px at 78% 24%, rgba(45, 212, 191, 0.26), transparent 66%),
      radial-gradient(520px 300px at 50% 78%, rgba(20, 184, 166, 0.22), transparent 62%);
    filter: blur(6px);
  }
  
  .home-light .mesh-gradient {
    background:
      radial-gradient(420px 260px at 20% 30%, rgba(59, 130, 246, 0.18), transparent 60%),
      radial-gradient(480px 280px at 72% 20%, rgba(16, 185, 129, 0.18), transparent 65%),
      radial-gradient(540px 300px at 50% 80%, rgba(14, 116, 144, 0.16), transparent 60%);
    filter: blur(6px);
  }
  
  /* 玻璃拟态卡片 */
  .glass-card {
    background: linear-gradient(180deg, rgba(255,255,255,0.08), rgba(255,255,255,0.04));
    border: 1px solid rgba(255,255,255,0.12);
    backdrop-filter: blur(14px);
    -webkit-backdrop-filter: blur(14px);
    position: relative;
    overflow: hidden;
  }
  
  /* 卡片 hover 霓虹描边（渐现） */
  .card-glow {
    pointer-events: none;
    background: linear-gradient(90deg, var(--from, #06b6d4), var(--to, #2dd4bf));
    opacity: 0;
    filter: blur(16px);
    transition: opacity .3s ease;
  }
  .glass-card:hover .card-glow {
    opacity: .25;
  }
  .home-light .card-glow {
    background: linear-gradient(90deg, rgba(59, 130, 246, 0.28), rgba(16, 185, 129, 0.32));
    filter: blur(20px);
  }
  
  .home-light .glass-card {
    background: rgba(255, 255, 255, 0.92);
    border: 1px solid rgba(14, 165, 233, 0.2);
    box-shadow: 0 18px 54px rgba(15, 118, 110, 0.12);
    color: #0f2533;
  }
  .home-light .glass-card:hover .card-glow {
    opacity: .18;
  }
  .home-light .glass-card .bg-white\/10 {
    background: rgba(240, 249, 255, 0.92);
    box-shadow: 0 8px 20px rgba(59, 130, 246, 0.14);
  }
  
  /* 霓虹边框按钮（浅色底） */
  .neon-btn {
    background: rgba(255,255,255,0.08);
    border: 1px solid rgba(34, 211, 238, 0.35);
    box-shadow:
      0 0 0 1px rgba(255,255,255,0.05) inset,
      0 8px 24px rgba(34, 211, 238, 0.28),
      0 0 24px rgba(45, 212, 191, 0.28);
    backdrop-filter: blur(10px);
  }
  .neon-btn:hover {
    transform: translateY(-1px);
    box-shadow:
      0 0 0 1px rgba(255,255,255,0.08) inset,
      0 12px 32px rgba(34, 211, 238, 0.36),
      0 0 36px rgba(45, 212, 191, 0.36);
  }
  .home-light .neon-btn {
    background: rgba(255,255,255,0.92);
    border: 1px solid rgba(14, 165, 233, 0.28);
    box-shadow:
      0 0 0 1px rgba(255, 255, 255, 0.6) inset,
      0 12px 32px rgba(59, 130, 246, 0.2),
      0 0 28px rgba(16, 185, 129, 0.2);
    color: #0f2533;
  }
  .home-light .neon-btn:hover {
    box-shadow:
      0 0 0 1px rgba(59, 130, 246, 0.2) inset,
      0 16px 36px rgba(16, 185, 129, 0.24),
      0 0 38px rgba(59, 130, 246, 0.22);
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
  
  /* 自适应排版：使用 clamp 建立流式字号与行高 */
  .display-title {
    font-size: clamp(1.75rem, 1.1rem + 2.6vw, 3.25rem);
    line-height: 1.15;
    letter-spacing: -0.01em;
  }
  .section-title {
    font-size: clamp(1.375rem, 1.05rem + 1.2vw, 2rem);
    line-height: 1.2;
    letter-spacing: -0.01em;
  }
  .lead {
    font-size: clamp(1rem, 0.94rem + 0.6vw, 1.25rem);
    line-height: 1.6;
  }
  .stat-value {
    font-size: clamp(1.625rem, 1.2rem + 1.6vw, 2rem);
    line-height: 1.2;
    font-family: 'Manrope', 'Inter', 'Noto Sans SC', -apple-system, BlinkMacSystemFont, sans-serif;
    font-variant-numeric: tabular-nums;
    font-feature-settings: 'tnum' 1;
  }

  .theme-toggle {
    backdrop-filter: blur(16px);
    -webkit-backdrop-filter: blur(16px);
    border: 1px solid transparent;
    transition: background 0.3s ease, border 0.3s ease, color 0.3s ease, box-shadow 0.3s ease;
  }
  .home-dark .theme-toggle {
    background: rgba(255, 255, 255, 0.08);
    border-color: rgba(255, 255, 255, 0.12);
    color: rgba(255, 255, 255, 0.85);
    box-shadow: 0 10px 28px rgba(6, 182, 212, 0.22);
  }
  .home-light .theme-toggle {
    background: rgba(255, 255, 255, 0.9);
    border-color: rgba(14, 165, 233, 0.22);
    color: #0f2533;
    box-shadow: 0 12px 32px rgba(59, 130, 246, 0.16);
  }
  .theme-label {
    font-weight: 600;
  }
  .home-dark .theme-label {
    color: rgba(255, 255, 255, 0.85);
  }
  .home-light .theme-label {
    color: #0f2533;
  }
  .bg-switch-track {
    transition: background-color 0.3s ease;
  }
  .home-dark .bg-switch-track {
    background: rgba(255, 255, 255, 0.22);
  }
  .home-light .bg-switch-track {
    background: rgba(14, 165, 233, 0.25);
  }
  .bg-switch-thumb {
    transition: transform 0.3s ease, background 0.3s ease;
  }
  .home-dark .bg-switch-thumb {
    background: #ffffff;
  }
  .home-light .bg-switch-thumb {
    background: rgba(15, 111, 140, 0.95);
  }

  /* 细节：小屏弱化网格，以减少视觉噪声 */
  @media (max-width: 640px) {
    .grid-overlay {
      background-size: 28px 28px, 28px 28px;
      opacity: 0.22;
    }
    .mesh-gradient {
      filter: blur(5px);
    }
  }

  @keyframes gradientShift {
    0% { background-position: 0% 0%; }
    100% { background-position: 100% 100%; }
  }
  @keyframes gridDrift {
    0% { transform: translate3d(0,0,0) scale(1); }
    50% { transform: translate3d(-20px,-12px,0) scale(1.02); }
    100% { transform: translate3d(0,0,0) scale(1); }
  }
  </style>