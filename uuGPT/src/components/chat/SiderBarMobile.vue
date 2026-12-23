<template>
  <transition name="fade">
    <div class="fixed top-0 left-0 w-full h-full bg-black bg-opacity-40 z-50" @click.self="closeSidebar">
    <aside
      class="h-full flex overflow-hidden flex-shrink-0 bg-gray-100 flex-col px-3 w-[clamp(8rem,80vw,20rem)]"
    >
      <!-- 顶部工具栏 -->
      <div class="flex justify-between items-center h-12">
        <!-- 左侧 -->
        <div class="flex">
          <button
            @click="closeSidebar"
            type="button"
            aria-label="$t('app.closeSidebar')"
            v-tippy="{
              content: $t('app.closeSidebar', { default: 'Close sidebar' }),
              placement: 'bottom-start'
            }"
            class="inline-flex items-center justify-center w-10 h-10 rounded-md hover:bg-gray-200"
          >
            <span class="sr-only">{{ $t("app.closeSidebar") }}</span>
            <IconMenu className="text-themegreen" />
          </button>
        </div>
        <!-- 右侧 -->
        <div class="flex gap-1">
          <!-- 搜索 -->
          <button
            @click="emit('open-search')"
            type="button"
            aria-label="$t('app.search')"
            v-tippy="{
              content: $t('app.search', { default: 'Search' }),
              placement: 'bottom'
            }"
            class="inline-flex items-center justify-center w-10 h-10 rounded-md hover:bg-gray-200"
          >
            <span class="sr-only">{{ $t("app.search") }}</span>
            <IconSearch className="text-themegreen" />
          </button>
          <!-- 新建聊天 -->
          <button
            @click="()=>{createNewChat();closeSidebar()}"
            type="button"
            aria-label="$t('app.newChat')"
            v-tippy="{
              content: $t('app.newChat', { default: 'New chat' }),
              placement: 'bottom'}"
            class="inline-flex items-center justify-center w-10 h-10 rounded-md hover:bg-gray-200"
          >
            <span class="sr-only">{{ $t("app.newChat") }}</span>
            <IconNewChat className="text-themegreen" />
          </button>
        </div>
      </div>

      <!-- 聊天列表 -->
      <div class="flex-1 min-h-0 overflow-y-auto scroll-fade" v-scroll-fade>
        <div v-if="globalParamentStore.isLoading_getChatList">
          <ChatlistSkeleton />
        </div>
        <div v-else>
          <SiderBarChatlist @select-chat="closeSidebar" />
        </div>
      </div>
      <!-- 用户工具栏 -->
      <div class="h-12">
        <div v-if="globalParamentStore.isLogin" class="flex items-center justify-between gap-2" @click="emit('open-user-menu')">
            <div class="flex items-center gap-2">
                <UserAvatar :avatar-url="userStore.userAvatar" :email="userStore.userEmail" />
                <span class="text-sm break-all h-8 leading-8 text-ellipsis overflow-hidden line-clamp-1">{{ userStore.userEmail }}
                </span>
                <IconBasicPlan v-if="userStore.userPlanMode === 'basic'" size="16" class="w-4 h-4 -ml-1 mt-0.5 flex-shrink-0" />
                <IconProPlan v-if="userStore.userPlanMode === 'pro'" size="16" class="w-4 h-4 -ml-1 mt-0.5 flex-shrink-0" />
            </div>
            <button type="button" 
            v-tippy="{
              content: $t('app.userMenu', { default: 'User menu' }),
              placement: 'bottom'
            }"
            class="inline-flex items-center justify-center w-10 h-10 rounded-md hover:bg-gray-200">
                <IconMoreVertical size="20" className="text-gray-800" />
            </button>
        </div>
        <div v-else class="flex items-center justify-between">
          <button
            @click="login"
            type="button"
            :aria-label="globalParamentStore.isLoading_getUserInfo ? $t('login.loggingIn', { default: 'Logging in' }) : $t('login.login')"
            class="inline-flex items-center justify-center px-3 h-10 rounded-md hover:bg-themegreenhover text-white bg-themegreen disabled:opacity-70 disabled:cursor-not-allowed"
            :disabled="globalParamentStore.isLoading_getUserInfo"
          >
            <IconLogin size="16" className="mr-2" />
            <span>{{ globalParamentStore.isLoading_getUserInfo ? $t('login.loggingIn', { default: 'Logging in' }) : $t('login.login') }}</span>
            <IconLoading v-if="globalParamentStore.isLoading_getUserInfo" size="16" className="ml-2" />
          </button>
          <button
            @click="showSettings"
            type="button"
            aria-label="$t('settings.title')"
            v-tippy="{
              content: $t('settings.title', { default: 'Settings' }),
              placement: 'bottom'
            }"
            class="inline-flex items-center justify-center w-10 h-10 rounded-md hover:bg-gray-200 text-themegreen"
          >
            <IconSettings />
          </button>
        </div>
      </div>
    </aside>
    </div>
  </transition>
</template>
<script setup>
import { ref, computed, defineProps, defineEmits } from "vue";
import { useI18n } from "vue-i18n";
import {
  IconMenu,
  IconNewChat,
  IconSearch,
  IconLogin,
  IconLogout,
  IconLoading,
  IconSettings,
  IconMoreVertical,
  IconBasicPlan,
  IconProPlan,
} from "@/components/icons";
import VueTippy from 'vue-tippy'
import 'tippy.js/dist/tippy.css'

import SiderBarChatlist from "@/components/chat/SiderBarChatlist.vue";
import { ChatlistSkeleton } from "@/components/loading";
import UserAvatar from "@/components/common/UserAvatar.vue";
import { useUserStore } from "@/stores/userStores";
import { useGlobalParamentStore } from "@/stores/globalParamentStores";
import { createNewChat } from "@/manages/chatManager";
const userStore = useUserStore();
const globalParamentStore = useGlobalParamentStore();

const { t, locale } = useI18n();

// 从父组件接收：auth、user、isUserMenuOpen
const props = defineProps({

});


// 统一事件定义（上移用户菜单控制）
const emit = defineEmits(['close', 'open-search', 'login', 'show-settings', 'open-user-menu']);

//todo: 事件定义
function closeSidebar() {
  emit('close');
}


function login() {
  // if (isLoggingIn.value) return;
  emit('login');
}
function showSettings() {
  emit('show-settings');
}


</script>
