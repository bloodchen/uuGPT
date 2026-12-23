<template>
  <transition name="slide-up-fade">
    <div class="flex px-0 -ml-0.5 md:ml-1">
      <div 
        :class="[
          'bg-gray-50 px-3 py-3 rounded-xl inline-block max-w-full text-sm lg:text-base shadow-md',
          isRetryable ? 'cursor-pointer hover:bg-gray-100 active:bg-gray-200 transition-colors' : ''
        ]"
        @click="handleClick"
        v-tippy="isRetryable ? {
          content: $t('app.clickToRetry', { default: 'Click to retry' }),
          placement: 'top'
        } : false"
      >
        <IconAlert class="-mt-0.5 w-[1rem] h-[1rem] lg:w-[1.25rem] lg:h-[1.25rem] text-themegreen mr-2 inline-flex" />
        <span v-if="errorConfig.useHtml" v-html="errorMessage"></span>
        <span v-else>{{ errorMessage }}</span>
      </div>
    </div>
  </transition>
</template>

<script setup>
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { IconAlert } from '@/components/icons'
import { useChatStore } from '@/stores/chatStores'
import { useUserStore } from '@/stores/userStores'

const props = defineProps({
  errorType: {
    type: String,
    required: true
  },
  modelType: {
    type: String,
    default: null
  },
  model: {
    type: String,
    default: null
  },
  // 消息索引，用于重试
  messageIndex: {
    type: Number,
    default: null
  },
  // 重试回调函数
  onRetry: {
    type: Function,
    default: null
  }
})

const emit = defineEmits(['retry'])

const chatStore = useChatStore()
const userStore = useUserStore()

// 安全地获取设备限制
const deviceLimit = computed(() => chatStore.limitInfo?.[userStore.userPlanMode.value]?.did ?? 0)
const cheapTokenLimit = computed(() => chatStore.limitInfo?.[userStore.userPlanMode.value]?.cheapTokens ?? 0)
const normalTokenLimit = computed(() => chatStore.limitInfo?.[userStore.userPlanMode.value]?.normalTokens ?? 0)
const expensiveTokenLimit = computed(() => chatStore.limitInfo?.[userStore.userPlanMode.value]?.expensiveTokens ?? 0)

// 计算剩余 tokens（确保不会返回负数，并处理 null/undefined 的情况）
const tokenLeft = computed(() => {
  if (props.modelType === 'cheap') {
    return Math.max(0, cheapTokenLimit.value - (userStore.used_FreeTokens.value ?? 0))
  }
  if (props.modelType === 'normal') {
    return Math.max(0, normalTokenLimit.value - (userStore.used_NormalTokens.value ?? 0))
  }
  // 默认处理 expensive 类型，如果 modelType 为 null 或 undefined 也会走这里
  return Math.max(0, expensiveTokenLimit.value - (userStore.used_ExpensiveTokens.value ?? 0))
})

const { t } = useI18n()

// 错误配置映射表
const errorConfigMap = {
  'ERR_API_TIMEOUT': {
    i18nKey: 'ERR.API_TIMEOUT',
    useHtml: false,
    params: {}
  },
  'ERR_NO_MORE_DEVICE': {
    i18nKey: 'ERR.NO_MORE_DEVICE',
    useHtml: true,
    params: () => ({ deviceLimit: deviceLimit.value })
  },
  'ERR_NO_MORE_TOKEN': {
    i18nKey: 'ERR.NO_MORE_TOKEN',
    useHtml: true,
    params: () => ({ model: props.model, modelType: props.modelType, tokenLeft: tokenLeft.value })
  },
  'ERR_VIP_ONLY': {
    i18nKey: 'ERR.VIP_ONLY',
    useHtml: true,
    params: () => ({ deviceLimit: deviceLimit.value })
  },
  'ERR_NO_ACCESS': {
    i18nKey: 'ERR.VIP_ONLY',
    useHtml: true,
    params: () => ({ deviceLimit: deviceLimit.value })
  },
  'ERR_NO_MORE_CALLS': {
    i18nKey: 'ERR.NO_MORE_CALLS',
    useHtml: true,
    params: (props) => ({ model: props.model, modelType: props.modelType })
  },
  'ERR_UNKNOWN_MODEL': {
    i18nKey: 'ERR.UNKNOWN_MODEL',
    useHtml: false,
    params: (props) => ({ model: props.model })
  },
  'ERR_UNKNOW_NETWORKERROR': {
    i18nKey: 'ERR.UNKNOW_NETWORKERROR',
    useHtml: false,
    params: {}
  },
  'ERR_CONNECTION_FAILED': {
    i18nKey: 'ERR.CONNECTION_FAILED',
    useHtml: false,
    params: {}
  },
  'ERR_INVALID_EMAIL': {
    i18nKey: 'ERR.INVALID_EMAIL',
    useHtml: true,
    params: {}
  },
  'ERR_NO_UID': {
    i18nKey: 'ERR.NO_UID',
    useHtml: true,
    params: {}
  }
}

// 获取当前错误的配置
const errorConfig = computed(() => {
  const config = errorConfigMap[props.errorType]
  if (config) {
    return config
  }
  // 默认配置（未知错误）
  return {
    i18nKey: 'ERR.UNKNOWN',
    useHtml: false,
    params: (props) => ({ messageErrorType: props.errorType })
  }
})

// 计算错误消息
const errorMessage = computed(() => {
  const params = typeof errorConfig.value.params === 'function' 
    ? errorConfig.value.params(props) 
    : errorConfig.value.params
  return t(errorConfig.value.i18nKey, params)
})

// 判断错误是否可以重试（网络错误、超时等可以重试）
const isRetryable = computed(() => {
  const retryableErrors = [
    'ERR_API_TIMEOUT',
    'ERR_UNKNOW_NETWORKERROR',
    'ERR_CONNECTION_FAILED',
    'ERR_UNKNOWN_MODEL',
    'ERR_NO_MORE_CALLS',
    'ERR_NO_MORE_TOKEN',
    'ERR_NO_MORE_DEVICE',
    'ERR_UNKNOWN'
  ]
  return retryableErrors.includes(props.errorType) && props.messageIndex !== null && props.onRetry !== null
})

// 处理点击事件
function handleClick() {
  if (isRetryable.value && props.onRetry) {
    props.onRetry(props.messageIndex)
    emit('retry', props.messageIndex)
  }
}
</script>

<style scoped>
.slide-up-fade-enter-active,
.slide-up-fade-leave-active {
  transition: all 0.3s ease;
}

.slide-up-fade-enter-from,
.slide-up-fade-leave-to {
  opacity: 0;
  transform: translateY(1rem);
}

.slide-up-fade-enter-to,
.slide-up-fade-leave-from {
  opacity: 1;
  transform: translateY(0);
}
</style>

