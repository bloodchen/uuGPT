<template>
  <DropdownMenu 
    ref="dropdownMenuRef"
    :is-open="isModelDropdownOpen"
    :trigger-ref="modelButtonRef" 
    :offset="[0, 8]"
    @update:is-open="(val) => $emit('update:isModelDropdownOpen', val)"
    @close="$emit('close')"
  >
    <div class="w-full sm:w-60 lg:w-72 py-2">
      <div class="overflow-y-auto scroll-fade" style="max-height: var(--menu-content-max-height, calc(100vh - 5rem));" v-scroll-fade>
        <template v-for="(model, index) in aiModelList" :key="index">
          <div class="">
            <!-- 一级：提供商行 -->
            <button
              v-show="showAiName(index)"
              class="sticky top-0 w-full flex items-center justify-between px-3 py-2 hover:bg-gray-100 bg-white z-10"
              @click="handleToggleSubMenu(model.aiName)"
              type="button"
            >
              <span class="inline-flex items-center gap-2 z-20">
                <component :is="iconComponentMap[model.iconName]" />
                <span class="text-sm text-gray-800">
                  {{ model.aiName }} 
                </span>
              </span>
              <IconChevronDown size="12" :className="internalOpenSubMenu === model.aiName ? 'transform rotate-180 text-gray-700' : 'text-gray-500'" />
            </button>

            <!-- 二级：具体模型列表 -->
            <div v-show="internalOpenSubMenu === model.aiName" class="pl-2">
              <button
                class="group w-full flex items-center justify-between px-3 py-2 hover:bg-gray-100 rounded-md"
                :aria-label="model.modelName"
                :class="[
                  activeCurrentModel === model.model ? 'bg-teal-50' : '',
                  !isModelAvailable(model.type, model.model) ? 'opacity-60 cursor-not-allowed' : 'font-black'
                ]"
                @click="handleSelectModel(model.model, model.type)"
                type="button"
              >
                <span class="text-sm text-gray-700 whitespace-nowrap overflow-hidden text-ellipsis flex items-center">
                  <span class="flex-1 overflow-hidden text-ellipsis whitespace-nowrap text-xs" >{{ model.modelName }}</span>
                  <span class="hidden group-hover:inline-block shrink-0 px-1 text-[0.5rem] rounded whitespace-nowrap h-4 mx-1" style="line-height: 1rem;"
                  :class="model.type === 'cheap' ? 'bg-slate-100 text-slate-600' : model.type === 'normal' ? 'bg-emerald-50 text-emerald-600' : 'bg-gray-900 text-yellow-500'">
                    {{ modelTypeLabel(model.type) }}
                  </span>  
                </span>
                <IconCheck v-if="activeCurrentModel === model.model" size="14" className="text-themegreen" />
              </button>
            </div>
          </div>
        </template>
      </div>
    </div>
  </DropdownMenu>
</template>

<script setup>
import { ref, computed, defineProps, defineEmits, defineExpose, watch, nextTick } from 'vue';
import { useI18n } from 'vue-i18n';
import DropdownMenu from '@/components/common/DropdownMenu.vue';
import { 
  IconChevronDown, 
  IconCheck,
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
  IconFavicon,
} from '@/components/icons';
import { useChatStore } from '@/stores/chatStores.js';
import { useGlobalParamentStore } from '@/stores/globalParamentStores.js';

const { t } = useI18n();
const chatStore = useChatStore();
const globalParamentStore = useGlobalParamentStore();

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
  IconFavicon,
};

// 获取当前使用的模型，如果 current_chat_model 为空则回退到 default_chat_model
const currentModel = computed(() => {
  const model = chatStore.current_chat_model;
  if (!model || model.trim() === '') {
    return chatStore.default_chat_model || '';
  }
  return model;
});

const props = defineProps({
  isModelDropdownOpen: {
    type: Boolean,
    required: true
  },
  modelButtonRef: {
    type: [Object, HTMLElement],
    default: null
  },
  // 可选：自定义当前模型，如果不提供则使用 chatStore 中的
  currentModelOverride: {
    type: String,
    default: null
  },
  // 可选：自定义模型列表，如果不提供则使用 chatStore.aiModelList
  aiModelListOverride: {
    type: Array,
    default: null
  },
  // 可选：自定义模型可用性检查函数，如果不提供则使用默认的 chatStore 检查
  isModelAvailableFn: {
    type: Function,
    default: null
  }
});

const emit = defineEmits([
  'update:isModelDropdownOpen',
  'close',
  'selectModel'
]);

const dropdownMenuRef = ref(null);
const internalOpenSubMenu = ref('');

// 计算实际使用的模型列表和当前模型
const aiModelList = computed(() => props.aiModelListOverride || chatStore.aiModelList);
const activeCurrentModel = computed(() => props.currentModelOverride || currentModel.value);

// 监听菜单打开状态，自动展开包含当前选中模型的二级菜单
watch(() => props.isModelDropdownOpen, (newVal, oldVal) => {
  if (newVal && !oldVal && activeCurrentModel.value) {
    const model = aiModelList.value.find(m => m.model === activeCurrentModel.value);
    if (model && model.aiName) {
      internalOpenSubMenu.value = model.aiName;
    }
  }
  if (!newVal) {
    internalOpenSubMenu.value = '';
  }
});

// 监听子菜单展开状态变化，当高度变化时重新计算位置
watch(() => internalOpenSubMenu.value, async () => {
  if (props.isModelDropdownOpen && dropdownMenuRef.value) {
    await nextTick();
    await new Promise(resolve => requestAnimationFrame(resolve));
    await new Promise(resolve => setTimeout(resolve, 50));
    if (dropdownMenuRef.value.recalculatePosition) {
      dropdownMenuRef.value.recalculatePosition();
    }
  }
});

function showAiName(index) {
  if (index === 0) {
    return true;
  }
  // 确保数组索引有效且元素存在
  if (!aiModelList.value[index] || !aiModelList.value[index - 1]) {
    return false;
  }
  return aiModelList.value[index].aiName !== aiModelList.value[index - 1].aiName;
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
  // 如果提供了自定义检查函数，使用它
  if (props.isModelAvailableFn) {
    return props.isModelAvailableFn(type, model);
  }
  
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

function handleToggleSubMenu(aiName) {
  internalOpenSubMenu.value = internalOpenSubMenu.value === aiName ? '' : aiName;
}

function handleSelectModel(model, type) {
  emit('selectModel', model, type);
}

// 暴露 dropdownMenuRef 的方法，供父组件调用
defineExpose({
  dropdownMenuRef,
  recalculatePosition: () => {
    if (dropdownMenuRef.value && dropdownMenuRef.value.recalculatePosition) {
      dropdownMenuRef.value.recalculatePosition();
    }
  }
});
</script>

