<template>
  <div class="sticky top-0 z-20 h-12 bg-white border-b border-gray-200">
    <div class="flex items-center justify-between px-2 h-full">
      <!-- 左侧 -->
      <div class="flex items-center gap-1 relative">
        <!-- 移动端侧边栏显示按钮 -->
        <button
          v-tippy="{
            content: $t('app.showSidebar', { default: 'Show sidebar' }),
            placement: 'bottom-start'
          }"
          aria-label="$t('app.showSidebar')"
          type="button"
          class="inline-flex lg:hidden items-center justify-center w-10 h-10 rounded-md hover:bg-gray-200"
          @click="showSidebarMobile()"
        >
          <span class="sr-only">{{ $t("app.showSidebar") }}</span>
          <IconMenu className="text-themegreen" />
        </button>

        <!-- PC端侧边栏显示按钮 -->
        <button
          v-if="!isSidebarPCOn"
          v-tippy="{
            content: $t('app.showSidebar', { default: 'Show sidebar' }),
            placement: 'bottom-start'
          }"
          @click="showSidebarPC()"
          type="button"
          aria-label="$t('app.showSidebar')"
          class="hidden lg:inline-flex items-center justify-center w-10 h-10 rounded-md hover:bg-gray-200"
        >
          <span class="sr-only">{{ $t("app.showSidebar") }}</span>
          <IconSiderBar className="text-themegreen" />
        </button>

        <!-- PC端侧边栏隐藏时的新建聊天按钮 -->
        <button
          v-if="!isSidebarPCOn"
          class="hidden lg:inline-flex items-center justify-center w-10 h-10 rounded-md hover:bg-gray-200"
          @click="createNewChat"
          type="button"
          aria-label="$t('app.newChat')"
          v-tippy="{
            content: $t('app.newChat', { default: 'New chat' }),
            placement: 'bottom-start'
          }"
        >
          <span class="sr-only">{{ $t("app.newChat") }}</span>
          <IconNewChat className="text-themegreen" />
        </button>

        <!-- 选择模型 -->
        <div class="relative">
          <button
            ref="modelButtonRef"
            class="inline-flex items-center justify-center w-auto h-10 px-2 rounded-md hover:bg-gray-200"
            @click="toggleModelDropdown"
            type="button"
            aria-label="$t('settings.switchModel')"
            v-tippy="{
              content: $t('settings.switchModel', { default: 'Switch model' }),
              placement: 'bottom'
            }"
          >
            <span class="sr-only">{{ $t("settings.switchModel") }}</span>
            <span class="inline-flex items-center gap-1">
              <component :is="getAiIcon(currentModel)" size="24" className="text-themegreen"/>
              <span class="text-xs text-gray-700 whitespace-nowrap inline-flex items-center">
                <!-- 模型名称超出显示省略号 -->
                <span class="flex overflow-hidden text-ellipsis whitespace-nowrap">
                  <template v-if="globalParamentStore.isLoading_modelList">
                    {{ $t('app.loading', { default: 'loading...' }) }}
                  </template>
                  <template v-else>
                    {{ findAiName(currentModel) }}
                  </template>
                </span>
                <!-- 当前模型类型 -->
                <span class="inline-flex shrink-0 px-1 text-[0.5rem] rounded whitespace-nowrap h-4 mx-1" style="line-height: 1rem;"
                :class="findModelType(currentModel) === 'cheap' ? 'bg-slate-100 text-slate-600' : findModelType(currentModel) === 'normal' ? 'bg-emerald-50 text-emerald-600' : findModelType(currentModel) === 'expensive' ? 'bg-gray-900 text-yellow-500' : 'bg-gray-500 text-white'">
                  {{ modelTypeLabel(findModelType(currentModel)) }}
                </span> 
              </span>
            </span>          
            <IconChevronDown size="12" className="text-gray-700 ml-1" />
          </button>

          <!-- 模型下拉：二级菜单-->
          <FullModelSelector
            ref="fullModelSelectorRef"
            :is-model-dropdown-open="isModelDropdownOpen"
            :model-button-ref="modelButtonRef"
            @update:isModelDropdownOpen="(val) => updateModelMenuState(val)"
            @close="closeModelMenu"
            @selectModel="selectModel"
          />
        </div>
      </div>

      <!-- 右侧 -->
      <div class="flex items-center gap-1">
        <!-- 移动端新聊天 -->
        <button
          class="inline-flex lg:hidden items-center justify-center w-10 h-10 rounded-md hover:bg-gray-200"
          @click="createNewChat"
          type="button"
          aria-label="$t('app.newChat')"
          v-tippy="{
            content: $t('app.newChat', { default: 'New chat' }),
            placement: 'bottom-end'
          }"
        >
          <span class="sr-only">{{ $t("app.newChat") }}</span>
          <IconNewChat className="text-themegreen" />
        </button>

        <!--PC端登录和用户菜单-->
        <template v-if="globalParamentStore.isLogin">
          <!-- 已登录：仅头像（PC可见），点击打开用户菜单 -->
          <button
            class="hidden lg:inline-flex items-center justify-center w-10 h-10 rounded-full hover:bg-gray-200"
            @click="emit('show-user-menu')"
            type="button"
            aria-label="$t('app.userMenu')"
            v-tippy="{
              content: $t('app.userMenu', { default: 'User menu' }),
              placement: 'bottom-end'
            }"
          >
            <UserAvatar :avatar-url="userStore.userAvatar" :email="userStore.userEmail" />
          </button>
        </template>
        <template v-else>
          <!-- 未登录：PC登录按钮（仅PC显示） -->
          <button
            @click="emit('login')"
            type="button"
            :aria-label="
              globalParamentStore.isLoading_getUserInfo
                ? $t('login.loggingIn', { default: 'Logging in' })
                : $t('login.login')
            "
            class="hidden lg:inline-flex items-center justify-center px-3 h-8 mr-2 rounded-md hover:bg-themegreenhover text-white bg-themegreen disabled:opacity-70 disabled:cursor-not-allowed"
            :disabled="globalParamentStore.isLoading_getUserInfo"
          >
            <IconLogin size="16" className="mr-2" />
            <span class="text-sm">{{
              globalParamentStore.isLoading_getUserInfo
                ? $t("login.loggingIn", { default: "Logging in" })
                : $t("login.login")
            }}</span>
            <IconLoading v-if="globalParamentStore.isLoading_getUserInfo" size="16" className="ml-2" />
          </button>
        </template>
      </div>
    </div>
  </div>
  <ModelUnavailableModal v-if="showModelNotAvailable" @close="showModelNotAvailable = false" />
</template>
<script setup>
import { defineProps, computed, ref, defineEmits, toRef, watch, nextTick } from "vue";
import {
  IconMenu,
  IconSlash,
  IconSiderBar,
  IconNewChat,
  IconLoading,
  IconLogin,
  IconBaichuan,
  IconClaude,
  IconCohere,
  IconDeepseek,
  IconGemini,
  IconGpt,
  IconGrok,
  IconLlama,
  IconMistral,
  IconMoonshot,
  IconPi,
  IconQwen,
  IconZhipu,
  IconDoubao,
  IconYuanbao,
  IconErnie,
  IconChevronDown,
  IconFavicon,
} from "@/components/icons";
import { useI18n } from "vue-i18n";
import UserAvatar from "@/components/common/UserAvatar.vue";
import FullModelSelector from "@/components/chat/FullModelSelector.vue";
import ModelUnavailableModal from "@/components/pricing/ModelUnavailableModal.vue";
import { useUserStore,useUserSettingsStore} from "@/stores/userStores.js";
import { useGlobalParamentStore } from "@/stores/globalParamentStores.js";
import { useChatStore } from "@/stores/chatStores.js";
import { updateChatModel,createNewChat } from "@/manages/chatManager.js";
import { updateUserSettings } from "@/manages/userManager.js";
import VueTippy from 'vue-tippy'
import 'tippy.js/dist/tippy.css'
import { toast } from '@manages/toast.js';

const chatStore = useChatStore();
const userStore = useUserStore();
const userSettingsStore = useUserSettingsStore();
const globalParamentStore = useGlobalParamentStore();
const { t, locale } = useI18n();
const showModelNotAvailable = ref(false);
// 图标组件映射
const iconComponentMap = {
  IconBaichuan,
  IconClaude,
  IconCohere,
  IconDeepseek,
  IconGemini,
  IconGpt,
  IconGrok,
  IconLlama,
  IconMistral,
  IconMoonshot,
  IconPi,
  IconQwen,
  IconZhipu,
  IconDoubao,
  IconYuanbao,
  IconErnie,
  IconChevronDown,
  IconFavicon
};

const emit = defineEmits([
  "show-sidebar-mobile",
  "show-sidebar-pc",
  "show-user-menu",
  "login",
]);

const props = defineProps({
  isSidebarPCOn: { type: Boolean, default: true },
});

const isModelDropdownOpen = ref(false);
const modelButtonRef = ref(null);
const fullModelSelectorRef = ref(null);

// 获取当前使用的模型，如果 current_chat_model 为空则回退到 default_chat_model
const currentModel = computed(() => {
  const model = chatStore.current_chat_model;
  if (!model || model.trim() === '') {
    return chatStore.default_chat_model || '';
  }
  return model;
});

function showSidebarMobile() {
  emit("show-sidebar-mobile");
}

function showSidebarPC() {
  emit("show-sidebar-pc");
}


function toggleModelDropdown() {
  isModelDropdownOpen.value = !isModelDropdownOpen.value;
}

function updateModelMenuState(val) {
  isModelDropdownOpen.value = val;
}

function closeModelMenu() {
  isModelDropdownOpen.value = false;
}

function getAiIcon(model) {
  const modelInfo = chatStore.aiModelList.find(m => m.model === model);
  if (modelInfo){
    return iconComponentMap[modelInfo.iconName];
  }
  else if(model === ""){
    return IconLoading;
  }
  else{
    return IconSlash;
  }
}

function selectModel(model, type) {
  if(!isModelAvailable(type, model)){
    //toast.error(t('app.modelNotAvailable', { default: '该模型限额已用尽或需要更高级的计划，请更换其他模型或升级计划' }));
    closeModelMenu()
    showModelNotAvailable.value = true;
    return;
  }
  isModelDropdownOpen.value = false;
  chatStore.current_chat_model = model;
  userSettingsStore.defaultModel = model;
  if(globalParamentStore.isLogin || globalParamentStore.isGuest){
    if(!globalParamentStore.isNewchat){
      updateChatModel(chatStore.current_chat_id, model);
    }
    updateUserSettings();
  }
}

function findAiName(model) {
  const modelInfo = chatStore.aiModelList.find(m => m.model === model);
  if(modelInfo){
    return modelInfo.modelName;
  }
  else{
    return model;
  }
}


function findModelType(model) {
  const modelInfo = chatStore.aiModelList.find(m => m.model === model);
  if(modelInfo){
    return modelInfo.type;
  }
  else{
    return 'unknown';
  }
}

function modelTypeLabel(type) {
  const labelMap = {
    cheap: t("app.modelTier.lite"),
    normal: t("app.modelTier.balanced"),
    expensive: t("app.modelTier.elite"),
    unknown: t("app.modelTier.unknown"),
  };
  return labelMap[type] || type;
}

function isModelAvailable(type, model = null) {
  // 如果用户未登录，允许免费模型和默认模型
  if (!globalParamentStore.isLogin && !globalParamentStore.isGuest) {
    // 允许 cheap 类型的模型（免费模型）
    if (type === 'cheap') {
      return true;
    }
    // 允许默认模型（无论类型）
    const defaultModel = chatStore.default_chat_model || chatStore.current_chat_model;
    if (model && model === defaultModel) {
      return true;
    }
    // 其他类型需要检查 token，但如果 limitInfo 中没有数据，假设不可用
    // 这里保持原逻辑，但可能会返回 false
  }
  
  // 已登录或游客用户，按原逻辑检查 token
  if (type === 'cheap') {
    return chatStore.leftCheapTokens > 0;
  }
  if (type === 'normal') {
    return chatStore.leftNormalTokens > 0;
  }
  if (type === 'expensive') {
    return chatStore.leftExpensiveTokens > 0;
  }
  return false;
}

// 注意：二级菜单展开状态现在由 FullModelSelector 组件内部管理
// 位置重新计算也由组件内部处理，无需在此监听
</script>
