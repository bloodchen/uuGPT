<!--
  Toast 通用消息提示组件
  
  功能特性:
  - 支持多种消息类型 (default, alert, success, err)
  - 支持多种位置 (top, bottom, center)
  - 支持自动隐藏和手动关闭
  - 支持图标显示
  - 支持进度条显示
  - 支持主题切换 (light, dark)
  - 支持消息格式化 (换行符处理)
  - 淡入淡出动画效果
  
  Props:
  - message: 消息内容 (必填)
  - type: 消息类型
  - position: 显示位置
  - autoHide: 自动隐藏时间 (毫秒，0表示不自动隐藏)
  - showIcon: 是否显示图标
  - theme: 主题样式
  
  Events:
  - close: 关闭事件
  
  Slots:
  - 无插槽，通过props传递内容
-->
<template>

    <Transition
      :name="transitionName"
      appear
      @enter="onEnter"
      @leave="onLeave"
    >
           <div
         :class="[
          'toast-container',
          `toast-${type}`,
          `toast-${position}`,
          { 'toast-with-icon': showIcon }
        ]"
        :style="toastStyle"
      >
        <div class="toast-content">
          <!-- 图标 -->
          <div v-if="showIcon" class="toast-icon">
            <svg v-if="type === 'alert'" class="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
              <path fill-rule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clip-rule="evenodd" />
            </svg>
            <svg v-else-if="type === 'err'" class="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
              <path fill-rule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clip-rule="evenodd" />
            </svg>
            <svg v-else-if="type === 'success'" class="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
              <path fill-rule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clip-rule="evenodd" />
            </svg>
          </div>
          
          <!-- 文本内容 -->
          <div class="toast-text" v-html="formattedMessage"></div>
          
          <!-- 关闭按钮 -->
          <button
            @click="close"
            class="toast-close"
            type="button"
            aria-label="关闭"
          >
            <IconClose size="16" className="w-4 h-4" />
          </button>
        </div>
        
        <!-- 进度条 -->
        <div
          v-if="autoHide > 0"
          class="toast-progress"
          :style="{ animationDuration: `${autoHide}ms` }"
        ></div>
      </div>
    </Transition>

  </template>
  
  <script setup>
  import { computed } from 'vue';
  import IconClose from '@/components/icons/iconsCommon/IconClose.vue';
  
  // 定义组件属性
  const props = defineProps({
    // 消息内容 (必填)
    message: {
      type: String,
      required: true
    },
    // 消息类型
    type: {
      type: String,
      default: 'default',
      validator: (value) => ['default', 'alert', 'success', 'err'].includes(value)
    },
    // 显示位置
    position: {
      type: String,
      default: 'bottom',
      validator: (value) => ['top', 'bottom', 'center'].includes(value)
    },
    // 自动隐藏时间 (毫秒，0表示不自动隐藏)
    autoHide: {
      type: Number,
      default: 3000
    },
    // 是否显示图标
    showIcon: {
      type: Boolean,
      default: false
    },
    // 主题样式
    theme: {
      type: String,
      default: 'light',
      validator: (value) => ['light', 'dark'].includes(value)
    }
  });
  
  // 定义组件事件
  const emit = defineEmits(['close']);
  
  // 格式化消息，处理换行符
  const formattedMessage = computed(() => {
    if (!props.message) return '';
    return props.message.replace(/\n/g, '<br>');
  });
  
  // 计算主题
  const isDarkTheme = computed(() => {
    // 可以通过CSS变量或props检测主题
    return props.theme === 'dark' || 
           (typeof window !== 'undefined' && 
            window.matchMedia && 
            window.matchMedia('(prefers-color-scheme: dark)').matches);
  });
  
  // 计算过渡动画名称
  const transitionName = computed(() => {
    switch (props.position) {
      case 'top':
        return 'toast-slide-down';
      case 'bottom':
        return 'toast-slide-up';
      case 'center':
        return 'toast-fade';
      default:
        return 'toast-slide-up';
    }
  });
  
  // 计算样式
  const toastStyle = computed(() => {
    const baseStyle = {
      maxWidth: '500px',
      width: '80%'
    };
    
    // 根据主题和类型设置颜色
    const colors = getColors();
    return {
      ...baseStyle,
      backgroundColor: colors.background,
      color: colors.text,
      borderColor: colors.border
    };
  });
  
  // 获取颜色配置
  const getColors = () => {
    const isDark = isDarkTheme.value;
    
    switch (props.type) {
      case 'alert':
        return {
          background: isDark ? '#78350f' : '#fef3c7', // 深黄/浅黄
          text: isDark ? '#fbbf24' : '#92400e', // 浅黄/深黄
          border: isDark ? '#f59e0b' : '#f59e0b' // 黄色边框
        };
      case 'success':
        return {
          background: isDark ? '#064e3b' : '#d1fae5', // 深绿/浅绿
          text: isDark ? '#34d399' : '#065f46', // 浅绿/深绿
          border: isDark ? '#10b981' : '#10b981' // 绿色边框
        };
      case 'err':
        return {
          background: isDark ? '#7f1d1d' : '#fee2e2', // 深红/浅红
          text: isDark ? '#FFA7A7' : '#991b1b', // 浅红/深红
          border: isDark ? '#ef4444' : '#ef4444' // 红色边框
        };
      default:
        return {
          background: isDark ? '#ffffff' : '#1f2937', // 白/深灰
          text: isDark ? '#1f2937' : '#ffffff', // 深灰/白
          border: isDark ? '#e5e7eb' : '#374151' // 浅灰/深灰
        };
    }
  };
  
  // 关闭Toast
  const close = () => {
    emit('close');
  };
  
  // 动画钩子
  const onEnter = (el) => {
    // 动画钩子，Vue会自动处理
  };
  
  const onLeave = (el) => {
    // 动画钩子，Vue会自动处理
  };
  
  // 暴露方法给父组件
  defineExpose({
    close
  });
  </script>
  
  <style scoped>
  .toast-container {
    position: fixed;
    z-index: 9999;
    padding: 12px 16px;
    border-radius: 8px;
    border: 1px solid;
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
    backdrop-filter: blur(8px);
    font-size: 14px;
    line-height: 1.5;
    word-wrap: break-word;
    max-width: 500px;
    width: 80%;
    pointer-events: auto;
  }
  
  /* 响应式宽度 */
  @media (min-width: 768px) {
    .toast-container {
      width: 100%;
      max-width: 500px;
    }
  }
  
  /* 位置样式 - 现在由ToastManager控制 */
  .toast-bottom,
  .toast-top,
  .toast-center {
    position: relative;
    transform: none;
    width: 100%;
  }
  
  /* 内容布局 */
  .toast-content {
    display: flex;
    align-items: flex-start;
    gap: 8px;
  }
  
  .toast-icon {
    flex-shrink: 0;
    margin-top: 1px;
  }
  
  .toast-text {
    flex: 1;
    min-width: 0;
  }
  
  .toast-close {
    flex-shrink: 0;
    background: none;
    border: none;
    cursor: pointer;
    padding: 2px;
    border-radius: 4px;
    opacity: 0.7;
    transition: opacity 0.2s;
  }
  
  .toast-close:hover {
    opacity: 1;
  }
  
  /* 进度条 */
  .toast-progress {
    position: absolute;
    bottom: 0;
    left: 0;
    height: 2px;
    background: currentColor;
    opacity: 0.3;
    animation: toast-progress linear forwards;
  }
  
  @keyframes toast-progress {
    from {
      width: 100%;
    }
    to {
      width: 0%;
    }
  }
  
  /* 动画 */
  .toast-slide-up-enter-active,
  .toast-slide-up-leave-active,
  .toast-slide-down-enter-active,
  .toast-slide-down-leave-active,
  .toast-fade-enter-active,
  .toast-fade-leave-active {
    transition: all 0.3s ease;
  }
  
  .toast-slide-up-enter-from {
    opacity: 0;
    transform: translateY(20px);
  }
  
  .toast-slide-up-leave-to {
    opacity: 0;
    transform: translateY(-20px);
  }
  
  .toast-slide-down-enter-from {
    opacity: 0;
    transform: translateY(-20px);
  }
  
  .toast-slide-down-leave-to {
    opacity: 0;
    transform: translateY(20px);
  }
  
  .toast-fade-enter-from {
    opacity: 0;
    transform: scale(0.9);
  }
  
  .toast-fade-leave-to {
    opacity: 0;
    transform: scale(0.9);
  }
  
  /* 图标样式 */
  .toast-with-icon .toast-content {
    align-items: center;
  }
  
  .toast-with-icon .toast-icon {
    margin-top: 0;
  }
  </style>
  