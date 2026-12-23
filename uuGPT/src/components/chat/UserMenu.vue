<template>
  <transition name="fade" mode="out-in">
    <div @click.self="close" @click.stop class="fixed top-0 left-0 w-screen z-[60]"
      :style="{ height: '100dvh' }">
    <div
      class="absolute z-50 w-[clamp(7.5rem,calc(80vw-1.5rem),18.5rem)] 
      left-2 bottom-12
      lg:left-auto lg:right-2 lg:bottom-auto lg:top-12

      bg-white border border-gray-300 py-2 rounded-lg shadow-lg overflow-y-auto overflow-x-hidden"
      @click.stop
    >
      <div class="flex w-full items-center px-2 flex-col">
        <div class="px-2 h-10 w-full flex items-center">
          <UserAvatar :avatar-url="userStore.userAvatar" :email="userStore.userEmail" size="1.25rem" class="mr-2" />
          <span
            class="text-xs text-gray-500 break-all leading-10 text-ellipsis overflow-hidden line-clamp-1"
            >{{ userStore.userEmail }}</span
          >
          <IconBasicPlan v-if="userStore.userPlanMode === 'basic' && userStore.userMxPlan !== 'mpro'" size="16" class="w-4 h-4 ml-1 mt-0.5 flex-shrink-0" />
          <IconProPlan v-if="userStore.userPlanMode === 'pro' || userStore.userMxPlan === 'mpro'" size="16" class="w-4 h-4 ml-1 mt-0.5 flex-shrink-0" />
        </div>
        <div 
          @click="goToPlan"
          class="px-2 h-10 w-full hover:bg-gray-100 rounded-md cursor-pointer flex items-center"
        >
          <IconPlan size="20" className="text-themegreen mr-2 flex-shrink-0" />
          <span class="flex justify-between w-full items-center">
            <span class="text-sm text-gray-800 whitespace-nowrap">{{
              userStore.userPlanMode === 'pro' || userStore.userMxPlan === 'mpro'
                ? $t('app.myPlan')
                : $t('app.upgradePlan')
            }}</span>
            <span class="flex items-center justify-center ml-2">
              <IconProPlan v-if="userStore.userPlanMode === 'pro' || userStore.userMxPlan === 'mpro'" class="w-5 h-5" />
              <IconBasicPlan v-else-if="userStore.userPlanMode === 'basic'" class="w-5 h-5" />
              <IconFreePlan v-else class="w-5 h-5" />
            </span>
          </span>
        </div>
      </div>
      <hr class="my-1 border-gray-200" />
      <div class="flex w-full items-center px-2 flex-col">
        <!-- 设置 -->
        <div @click="showSettings" class="px-2 h-10 w-full hover:bg-gray-100 rounded-md cursor-pointer flex items-center">
            <IconSettings size="20" className="text-themegreen mr-2 flex-shrink-0" />
            <span class="flex justify-between w-full items-center">
                <span class="text-sm text-gray-800 whitespace-nowrap">{{ $t("settings.title") }}</span>
            </span>
        </div>
        <!-- 反馈 -->
        <div @click="goToFeedback" class="px-2 h-10 w-full hover:bg-gray-100 rounded-md cursor-pointer flex items-center">
            <IconFeedback size="20" className="text-themegreen mr-2 flex-shrink-0" />
            <span class="flex justify-between w-full items-center">
                <span class="text-sm text-gray-800 whitespace-nowrap">{{ $t("app.feedback") }}</span>
            </span>
        </div>
      </div>
      <hr class="my-1 border-gray-200" />
      <div class="flex w-full items-center px-2 flex-col">
        <!-- 登出 -->
        <div @click="emit('logout')" class="px-2 h-10 w-full hover:bg-gray-100 rounded-md cursor-pointer flex items-center">
            <IconLogout size="20" className="text-themegreen mr-2 flex-shrink-0" />
            <span class="flex justify-between w-full items-center">
                <span class="text-sm text-gray-800 whitespace-nowrap">{{ $t("login.logout") }}</span>
            </span>
        </div>
      </div>
    </div>
</div>
  </transition>
</template>
<script setup>
import {
  IconSettings,
  IconLogout,
  IconHelpCircle,
  IconFeedback,
  IconPlan,
  IconFreePlan,
  IconBasicPlan,
  IconProPlan,
} from "@/components/icons";
import UserAvatar from "@/components/common/UserAvatar.vue";
import { useUserStore } from "@/stores/userStores";
const userStore = useUserStore();

//todo: 事件定义
const emit = defineEmits(['show-settings', 'logout', 'close', 'open-plan', 'open-feedback']);

function close() {
  emit('close');
}

function goToPlan() {
  emit('open-plan');
}
function showSettings() {
  emit('show-settings');
  close();
}
function goToFeedback() {
  emit('open-feedback');
}
</script>
