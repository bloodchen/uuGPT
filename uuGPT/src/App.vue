<template id="app" :class="{ 'touch-device': globalParamentStore.isTouchDevice }">
  <!-- 应用加载动画 -->
  <AppLoading v-if="globalParamentStore.isLoading || loading_ottcallback" />

  <!-- 主要内容 -->
  <div v-show="!globalParamentStore.isLoading">
    <router-view />
  </div>
</template>

<script setup>
import { ref, onMounted, watch, onBeforeUnmount, nextTick } from 'vue';
import { useRoute } from 'vue-router';
import { AppLoading } from '@/components/loading';
import { useGlobalParamentStore } from '@/stores/globalParamentStores.js';
import { useUserStore, useUserSettingsStore } from '@/stores/userStores.js';
import browserSignature from 'browser-signature'
import { toast } from '@/manages/toast.js';
import Cookies from 'js-cookie';
import { autoLoginWithMaxthon, autoLogin } from '@/manages/userManager.js';
import { getAiModels } from '@/manages/chatManager.js';
import { useSEO } from '@/composables/useSEO.js';
import { updateMetaTag } from '@/utils/seoUtils.js';
import { useI18n } from 'vue-i18n';
import { useViewportHeight } from '@/composables/useViewportHeight.js';
const { locale } = useI18n();
const globalParamentStore = useGlobalParamentStore();
const loading_ottcallback = ref(false);
const userStore = useUserStore();
const userSettingsStore = useUserSettingsStore();
const route = useRoute();
const isAppLoading = ref(false);

// 应用 SEO
useSEO();

// 根据路由设置 robots meta 标签
watch(
  () => route.path,
  () => {
    const indexable = route.meta?.indexable ?? true;
    if (indexable === false) {
      updateMetaTag('robots', 'noindex, nofollow');
    } else {
      updateMetaTag('robots', 'index, follow');
    }
  },
  { immediate: true }
);

onMounted(async () => {
  globalParamentStore.isLoading = true;
  document.getElementById('index_loading').remove();
  // 改进的移动端检测（保留原有逻辑）
  globalParamentStore.isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
  
  // 触屏设备检测（更准确，包括大屏平板）
  globalParamentStore.isTouchDevice = 
    'ontouchstart' in window || 
    navigator.maxTouchPoints > 0 ||
    (window.matchMedia && window.matchMedia('(pointer: coarse)').matches);
  
  // 在根元素添加触屏类名（用于 CSS 兼容性）
  // 只在触屏设备上启用视口高度管理
  if (globalParamentStore.isTouchDevice) {
    document.documentElement.classList.add('touch-device');
    useViewportHeight();
  }
  if(route.path ==='/framed' || route.name === 'Framed'){

    return;
  }
  globalParamentStore.browser_signature = browserSignature();
  if(userSettingsStore.language == ''){
    const browserLang = navigator.language || navigator.userLanguage || 'en'
    const langCode = browserLang.split('-')[0].toLowerCase()
    userSettingsStore.language = langCode;
  }
  if (userSettingsStore.language !== locale.value) {
    locale.value = userSettingsStore.language;
  }
  getAiModels();
  // 获取 hash：OTT 回跳可能为 #ottcallback 或 #ottcallback&...
  const rawHash = window.location.hash.substring(1);
  const hashKey = rawHash.split('&')[0];
  let uugpt_ut = Cookies.get('uugpt_ut');
  let mxtoken = Cookies.get('MXTOKEN');
  //判断window.maxthon是否存在
  let isMaxthon = window.maxthon;
  if(isMaxthon && mxtoken && !uugpt_ut) {
    await autoLoginWithMaxthon(mxtoken);

    return;
  }
  // OTT 登录：uugpt_ut 常为 HttpOnly，document.cookie 读不到，不能依赖 Cookies.get；axios withCredentials 仍会带上 Cookie
  if (hashKey === 'ottcallback') {
    loading_ottcallback.value = true;
    try {
      await autoLogin();
    } finally {
      loading_ottcallback.value = false;
    }
    window.location.hash = '';

    return;
  }
  // 游客：有 uid/cookie 也不请求 /user/info（与线上逻辑一致）
  if (globalParamentStore.isGuest) {
    return;
  }
  // uugpt_ut 常为 HttpOnly，Cookies.get 恒为假；不能再用「读不到 cookie」清掉登录态。
  // 以 persist 的 isLogin 或可读 cookie 为准尝试拉 /user/info，由接口结果同步状态。
  if (globalParamentStore.isLogin || uugpt_ut) {
    try {
      await autoLogin();
    } catch {
      globalParamentStore.isLogin = false;
    }
  } else {
    globalParamentStore.isLogin = false;
  }
});

</script>

<style scoped></style>
