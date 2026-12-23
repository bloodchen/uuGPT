<template>
  <div v-if="isLoading" class="flex h-screen w-screen bg-white" :class="globalParamentStore.isTouchDevice ? 'touch-height' : 'h-screen'">
    <ChatPageSkeleton />
  </div>
  <div v-if="!isLoading" class="flex flex-col lg:flex-row" :class="globalParamentStore.isTouchDevice ? 'touch-height' : 'h-screen'">
    <SiderBarPC v-if="isSidebarPCOn" :isChatListLoading="isChatListLoading" @hide-sidebar-pc="isSidebarPCOn = false"
      @open-search="isSearchOn = true" />
    <div class="flex-1 relative h-full">
      <!-- 分享模式顶部 -->
      <div v-if="globalParamentStore.isShareOn"
        class="absolute top-0 left-0 w-full h-12 bg-white z-40 border-b border-themegreyborder">
        <div class="flex max-w-3xl mx-auto h-full items-center justify-between px-4">
          <div class="flex flex-col items-start justify-center">
            <h2 class="text-sm font-bold">
              {{ $t("app.share", { default: "Share Mode" }) }}
            </h2>
            <p class="text-xs text-gray-500">
              {{
                $t("app.shareDialogues", {
                  default: "Share your conversation with others",
                })
              }}
            </p>
          </div>
          <button @click="globalParamentStore.isShareOn = false" class="p-2 rounded-full hover:bg-gray-100"
            :aria-label="$t('app.cancel', { default: 'Cancel Share' })">
            <IconClose size="20" class="text-gray-500" />
          </button>
        </div>
      </div>
      <!-- 顶部栏 -->
      <Topbar :isSidebarPCOn="isSidebarPCOn" @show-sidebar-mobile="isSidebarMobileOn = true"
        @show-sidebar-pc="isSidebarPCOn = true" @show-user-menu="isUserMenuOpen = true" @login="login" />
      <ChatMain @shareLink="shareLink" @shareImage="shareImage" />
    </div>
  </div>
  <SiderBarMobile v-if="!isLoading && isSidebarMobileOn" @open-search="isSearchOn = true" @login="login"
    @close="isSidebarMobileOn = false" @show-settings="isSettingsOn = true" @open-user-menu="isUserMenuOpen = true" />
  <UserMenu v-if="isUserMenuOpen" @show-settings="isSettingsOn = true" @logout="userLogout"
    @close="isUserMenuOpen = false" @open-plan="openPlan" @open-feedback="openFeedback" />
  <SearchModal v-if="isSearchOn" :isSearchOn="isSearchOn" @close="isSearchOn = false" />
  <SettingsModal v-if="isSettingsOn" @close="isSettingsOn = false" />
  <SharePreviewModal v-if="isShareImageOn" @close="isShareImageOn = false" :shareMessagesIndexs="shareMessagesIndexs"
    :mode="shareMode" />

  <div v-if="isInstallPromptVisable"
    class="fixed bottom-20 left-0 right-0 mx-auto w-auto bg-slate-200/90 backdrop-blur-sm rounded-lg shadow-lg p-3 max-w-xs z-50 flex items-center justify-center">
    <img src="/uugpt_favicon_128.webp" :alt="$t('app.appname', { default: 'uuGPT' })" class="w-8 h-8 mr-2" />
    <p class="text-sm text-gray-500 flex-1 mr-2">{{ $t("app.installPrompt") }}</p>
    <button @click="pwainstall" :aria-label="$t('app.installAdd', { default: 'Install' })" class="bg-themegreen text-white px-3 py-1 rounded text-sm hover:bg-[themegreenhover] transition cursor-pointer hover:scale-105 mr-10">
      {{ $t("app.installAdd") }}
    </button>
    <button @click="close_pwainstall" :aria-label="$t('app.close', { default: 'Close' })" class="absolute right-2 p-2 rounded-full hover:bg-gray-100">
      <IconClose size="20" class="text-gray-500" />
    </button>
  </div>

</template>
<script setup>
import { ref, onMounted, watch } from "vue";
import { useI18n } from "vue-i18n";
import ChatMain from "@/components/chat/ChatMain.vue";
import Topbar from "@/components/chat/Topbar.vue";
import SiderBarPC from "@/components/chat/SiderBarPC.vue";
import SiderBarMobile from "@/components/chat/SiderBarMobile.vue";
import SettingsModal from "@/components/chat/SettingsModal.vue";
import SearchModal from "@/components/chat/SearchModal.vue";
import UserMenu from "@/components/chat/UserMenu.vue";
import SharePreviewModal from "@/components/chat/SharePreviewModal.vue";
import ChatPageSkeleton from "@/components/loading/ChatPageSkeleton.vue";
import { IconClose, IconShareLink, IconShareImage } from "@/components/icons";
import { useUserStore } from "@/stores/userStores";
import { useGlobalParamentStore } from "@/stores/globalParamentStores";
import { initData, getSharedMessages } from '@/manages/chatManager';
import { useChatStore } from "@/stores/chatStores";
import { userLogin, userLogout } from "@/manages/userManager";
import { getAiLimit } from "@/manages/planManager.js";
import { parseHashParams, removeHashParam } from "@/utils/utils";
import { toast } from '@/manages/toast';
import { useUserSettingsStore } from "@/stores/userStores";

const { t, locale } = useI18n();
const userStore = useUserStore();
const globalParamentStore = useGlobalParamentStore();
const chatStore = useChatStore();
const userSettingsStore = useUserSettingsStore();

const isLoading = ref(true);
const isChatListLoading = ref(false); // 聊天列表获取中

// PWA 安装提示
const isInstallPromptVisable = ref(false);

// 弹窗状态参数控制
const isSettingsOn = ref(false);
const isSearchOn = ref(false);
const isSidebarPCOn = ref(true);
const isSidebarMobileOn = ref(false);
const isUserMenuOpen = ref(false);
//分享模式
const isSharePreviewOn = ref(false);
const isShareLinkOn = ref(false);
const isShareImageOn = ref(false);
const shareMode = ref('image'); // 'image' | 'link'


watch(() => globalParamentStore.isLogin, (newVal) => {
  if (newVal && !globalParamentStore.isGuest) {
    setTimeout(() => {
      initData();
    }, 200);
  }
});

const shareMessagesIndexs = ref([]);
onMounted(() => {
  globalParamentStore.isLoading = false;
  if(userSettingsStore.defaultFontSize !==''){
    document.documentElement.style.fontSize = userSettingsStore.defaultFontSize + 'px';
  }
  getAiLimit();
  let share = parseHashParams().share?.split(',');
  if (share) {
    initData(share);
    removeHashParam("share");
  } else {
    initData();
  }

  setTimeout(()=>{
    // 初始化 PWA 安装提示
    if (typeof window !== "undefined" && window.self_promp) {
    isInstallPromptVisable.value = globalParamentStore.isShowInstallPrompt;
  } else {
    isInstallPromptVisable.value = false;
  }
  },1000);

  // 注册 Service Worker
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('/service-worker.js', { scope: '/chat' })
      .then(() => {
        // Service Worker registered successfully
      })
      .catch(() => {
        // Service Worker registration failed
      });
  }
  isLoading.value = false;
});
function pwainstall() {
  window.self_promp.prompt();
  window.self_promp.userChoice.then((choiceResult) => {
    if (choiceResult.outcome === "accepted") {
      globalParamentStore.isShowInstallPrompt = false;
      isInstallPromptVisable.value = false;
    }
  });
}
function close_pwainstall() {
  globalParamentStore.isShowInstallPrompt = false;
  isInstallPromptVisable.value = false;
}

function showSettings() {
  // Show settings
}

function openPlan() {
  try {
    window.open("/pricing", "_blank");
  } catch (e) {
    toast.error(t('app.openPlanFailed', { default: 'Open plan failed' }));
  }
}

function openFeedback() {
  try {
    window.open("https://commonapi.mxfast.com/static/feedback/?app=uugpt", "_blank");
  } catch (e) {
    toast.error(t('app.openFeedbackFailed', { default: 'Open feedback failed' }));
  }
}

function login() {
  userLogin();
}

function shareLink(indexes) {
  indexes.sort((a, b) => a - b);
  shareMessagesIndexs.value = indexes;
  shareMode.value = 'link';
  isShareImageOn.value = true;
}


function shareImage(indexes) {
  indexes.sort((a, b) => a - b);
  shareMessagesIndexs.value = indexes;
  shareMode.value = 'image';
  isShareImageOn.value = true;
}




</script>
