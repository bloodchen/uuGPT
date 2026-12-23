<template>
    <!-- 模型选择下拉菜单 -->
    <DropdownMenu 
        ref="dropdownMenuRef"
        :is-open="isOpen|| false" 
        :trigger-ref="triggerRef"
        :offset="[0, 8]" 
        @update:is-open="emit('update:isOpen', $event)"
        @close="emit('close')">
        <div class="w-full sm:w-60 lg:w-56 py-2">
            <div class="overflow-y-auto scroll-fade" style="max-height: var(--menu-content-max-height, calc(100vh - 5rem));" v-scroll-fade>
                <template v-for="(model, index) in chatStore.aiModelList" :key="index">
                    <div>
                        <!-- 一级：提供AI公司名称 -->
                        <button 
                        v-show="showAiName(index)" 
                        @click="()=>{openSubMenus = openSubMenus === model.aiName ? '' : model.aiName}"
                        class="sticky top-0 w-full flex items-center justify-between px-3 py-2 hover:bg-gray-100 bg-white z-10"
                            type="button">
                            <span class="inline-flex items-center gap-2">
                                <component :is="iconComponentMap[model.iconName]" size="16" />
                                <span class="text-xs text-gray-800">{{ model.aiName }}</span>
                            </span>
                            <IconChevronDown 
                            size="12"
                            :className="openSubMenus === model.aiName ? 'transform rotate-180 text-gray-700' : 'text-gray-500'" />
                        </button>

                        <!-- 二级：具体模型列表 -->
                        <div v-show="openSubMenus === model.aiName" class="pl-6">
                            <button
                                class="w-full flex items-center justify-between px-3 py-2 hover:bg-gray-100 rounded-md"
                                @click="emit('selectModel', model.model)" type="button">
                                <span class="text-xs text-gray-900 whitespace-nowrap overflow-hidden text-ellipsis">
                                    <!-- <span class="hidden sm:inline mr-1">{{ model.aiName }}</span> -->
                                    <span>{{ model.modelName }}</span>
                                </span>
                                <IconCheck v-if="model.model == props.model" size="14"
                                    className="text-themegreen" />
                            </button>
                        </div>
                    </div>
                </template>
            </div>
        </div>
    </DropdownMenu>
</template>
<script setup>
import { ref, watch, computed, defineProps, defineEmits, onMounted, nextTick } from "vue";
import { useI18n } from "vue-i18n";
import {
  IconSend,
  IconStop,
  IconToTheBottom,
  IconCopy,
  IconCheck,
  IconDelete,
  IconDeleteAll,
  IconPDF,
  IconQR,
  IconShare,
  IconShareImage,
  IconShareLink,
  IconCrossCircleSolid,
  IconInfo,
  IconMore,
  IconRetry,
  IconChevronDown,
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
  IconFavicon,
  IconErnie,
} from "@/components/icons";
import DropdownMenu from "@/components/common/DropdownMenu.vue";
import { useChatStore } from "@/stores/chatStores";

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
  IconFavicon,
  IconErnie,
  IconFavicon,
};
const { t, locale } = useI18n();
const chatStore = useChatStore();
const emit = defineEmits(["update:isOpen","close","selectModel"]);
const props = defineProps({
  // 是否显示菜单
  isOpen: {
    type: Boolean,
    default: false
  },
  // 触发按钮的引用或元素
  model: {
    type: String,
    default: null
  },
  triggerRef:{
    type: [Object, HTMLElement],
    default: null
  }

})
const openSubMenus = ref('');
const dropdownMenuRef = ref(null);

// 监听菜单打开状态，自动展开包含当前选中模型的二级菜单
watch(() => props.isOpen, (newVal, oldVal) => {
  // 当菜单从关闭变为打开时
  if (newVal && !oldVal && props.model) {
    // 找到当前选中模型对应的 aiName
    const currentModel = chatStore.aiModelList.find(m => m.model === props.model);
    if (currentModel && currentModel.aiName) {
      openSubMenus.value = currentModel.aiName;
    }
  }
  // 当菜单关闭时，重置展开状态
  if (!newVal) {
    openSubMenus.value = '';
  }
});

// 监听子菜单展开状态变化，当高度变化时重新计算位置
watch(() => openSubMenus.value, async () => {
  if (props.isOpen && dropdownMenuRef.value) {
    // 等待DOM更新后再重新计算位置
    await nextTick();
    await new Promise(resolve => requestAnimationFrame(resolve));
    if (dropdownMenuRef.value.recalculatePosition) {
      dropdownMenuRef.value.recalculatePosition();
    }
  }
});

const showAiName = (index) => {
  if(index === 0){
    return true;
  }
  return chatStore.aiModelList[index].aiName !== chatStore.aiModelList[index-1].aiName;
}
</script>