<!--
  ToastManager 提示消息管理器组件
  
  功能特性:
  - 统一管理多个提示消息
  - 支持多种消息类型
  - 支持自动隐藏
  - 支持手动关闭
  - 支持队列管理
  - 支持位置配置
  - 响应式设计
  
  Props:
  - maxToasts: 最大提示数量
  - position: 提示位置
  - autoHide: 是否自动隐藏
  - autoHideDelay: 自动隐藏延迟时间
  - zIndex: 层级
  
  Events:
  - toastAdd: 添加提示事件
  - toastRemove: 移除提示事件
  
  Slots:
  - 无插槽，通过API调用管理
-->
<template>
  <div class="toast-manager">
    <!-- 顶部Toast容器 -->
    <TransitionGroup
      name="toast-list"
      tag="div"
      class="toast-list toast-list-top"
    >
      <Toast
        v-for="toast in topToasts"
        :key="toast.id"
        :message="toast.message"
        :type="toast.type"
        :position="toast.position"
        :auto-hide="toast.autoHide"
        :show-icon="toast.showIcon"
        :theme="toast.theme"
        @close="removeToast(toast.id)"
        ref="toastRefs"
      />
    </TransitionGroup>

    <!-- 中间Toast容器 -->
    <TransitionGroup
      name="toast-list"
      tag="div"
      class="toast-list toast-list-center"
    >
      <Toast
        v-for="toast in centerToasts"
        :key="toast.id"
        :message="toast.message"
        :type="toast.type"
        :position="toast.position"
        :auto-hide="toast.autoHide"
        :show-icon="toast.showIcon"
        :theme="toast.theme"
        @close="removeToast(toast.id)"
        ref="toastRefs"
      />
    </TransitionGroup>

    <!-- 底部Toast容器 -->
    <TransitionGroup
      name="toast-list"
      tag="div"
      class="toast-list toast-list-bottom"
    >
      <Toast
        v-for="toast in bottomToasts"
        :key="toast.id"
        :message="toast.message"
        :type="toast.type"
        :position="toast.position"
        :auto-hide="toast.autoHide"
        :show-icon="toast.showIcon"
        :theme="toast.theme"
        @close="removeToast(toast.id)"
        ref="toastRefs"
      />
    </TransitionGroup>
  </div>
</template>

<script setup>
import { ref, nextTick, computed } from 'vue';
import Toast from './Toast.vue';

const toasts = ref([]);
const toastRefs = ref([]);

// 按位置分离Toast
const topToasts = computed(() => toasts.value.filter(toast => toast.position === 'top'));
const centerToasts = computed(() => toasts.value.filter(toast => toast.position === 'center'));
const bottomToasts = computed(() => toasts.value.filter(toast => toast.position === 'bottom'));

let nextId = 1;

// 添加Toast
const addToast = (options) => {
  const toast = {
    id: nextId++,
    message: options.message,
    type: options.type || 'default',
    position: options.position || 'bottom',
    autoHide: options.autoHide !== undefined ? options.autoHide : 5000,
    showIcon: options.showIcon || false,
    theme: options.theme || 'light'
  };
  
  toasts.value.push(toast);
  
  // 如果设置了自动隐藏，在隐藏后移除
  if (toast.autoHide > 0) {
    setTimeout(() => {
      removeToast(toast.id);
    }, toast.autoHide);
  }
  
  return toast.id;
};

// 移除Toast
const removeToast = (id) => {
  const index = toasts.value.findIndex(toast => toast.id === id);
  if (index > -1) {
    toasts.value.splice(index, 1);
  }
};

// 清空所有Toast
const clearAll = () => {
  toasts.value = [];
};

// 便捷方法
const show = {
  default: (message, options = {}) => addToast({ message, type: 'default', ...options }),
  success: (message, options = {}) => addToast({ message, type: 'success', showIcon: true, ...options }),
  alert: (message, options = {}) => addToast({ message, type: 'alert', showIcon: true, ...options }),
  error: (message, options = {}) => addToast({ message, type: 'err', showIcon: true, ...options })
};

// 暴露方法给父组件
defineExpose({
  addToast,
  removeToast,
  clearAll,
  show
});
</script>

<style scoped>
.toast-manager {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  pointer-events: none;
  z-index: 9999;
}

.toast-list {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
  width: 100%;
  max-width: 500px;
}

.toast-list-top {
  position: fixed;
  top: 20px;
  left: 50%;
  transform: translateX(-50%);
  z-index: 10000;
}

.toast-list-center {
  position: fixed;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  z-index: 10000;
}

.toast-list-bottom {
  position: fixed;
  bottom: calc(90px + env(safe-area-inset-bottom));
  left: 50%;
  transform: translateX(-50%);
  z-index: 10000;
}

/* Toast列表动画 */
.toast-list-enter-active,
.toast-list-leave-active {
  transition: all 0.3s ease;
}

.toast-list-enter-from {
  opacity: 0;
  transform: translateY(20px);
}

.toast-list-leave-to {
  opacity: 0;
  transform: translateY(-20px);
}

.toast-list-move {
  transition: transform 0.3s ease;
}
</style> 