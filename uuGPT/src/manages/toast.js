import { createApp, h } from 'vue';
import ToastManager from '@components/common/ToastManager.vue';
import i18n from '@/i18n/index.js';

class ToastService {
  constructor() {
    this.toastManager = null;
    this.app = null;
    this.container = null;
    // 错误提示防抖相关
    this.lastErrorTime = 0;
    this.errorDebounceDelay = 2000; // 2秒内只显示一个错误提示
    this.pendingErrorMessages = []; // 待显示的错误消息队列
    this.errorDebounceTimer = null;
  }

  // 初始化Toast服务
  init() {
    if (this.toastManager) return;

    // 创建容器
    this.container = document.createElement('div');
    this.container.id = 'toast-container';
    document.body.appendChild(this.container);

    // 创建Vue应用
    this.app = createApp({
      render: () => h(ToastManager, { ref: 'toastManager' })
    });

    // 挂载应用
    const vm = this.app.mount(this.container);
    this.toastManager = vm.$refs.toastManager;
  }

  // 显示默认Toast
  show(message, options = {}) {
    this.ensureInit();
    return this.toastManager.show.default(message, options);
  }

  // 显示成功Toast
  success(message, options = {}) {
    this.ensureInit();
    return this.toastManager.show.success(message, options);
  }

  // 显示警告Toast
  alert(message, options = {}) {
    this.ensureInit();
    return this.toastManager.show.alert(message, options);
  }

  // 显示错误Toast（带防抖机制）
  error(message, options = {}) {
    this.ensureInit();
    const now = Date.now();
    
    // 如果距离上次错误提示时间小于防抖延迟，则加入队列
    if (now - this.lastErrorTime < this.errorDebounceDelay) {
      // 将消息加入待显示队列（去重）
      if (!this.pendingErrorMessages.includes(message)) {
        this.pendingErrorMessages.push(message);
      }
      
      // 清除之前的定时器
      if (this.errorDebounceTimer) {
        clearTimeout(this.errorDebounceTimer);
      }
      
      // 设置新的定时器，在防抖延迟后显示错误提示
      const remainingTime = this.errorDebounceDelay - (now - this.lastErrorTime);
      this.errorDebounceTimer = setTimeout(() => {
        // 显示第一个错误消息（如果有多个错误，显示数量提示）
        let finalMessage = this.pendingErrorMessages[0] || message;
        if (this.pendingErrorMessages.length > 1) {
          const errorCountText = i18n?.global?.t('app.errors', { default: 'errors' }) || 'errors';
          finalMessage = `${finalMessage} (${this.pendingErrorMessages.length} ${errorCountText})`;
        }
        
        this.toastManager.show.error(finalMessage, options);
        this.lastErrorTime = Date.now();
        
        // 清空队列和定时器
        this.pendingErrorMessages = [];
        this.errorDebounceTimer = null;
      }, remainingTime);
      
      return null;
    } else {
      // 距离上次错误提示时间足够长，直接显示
      this.lastErrorTime = now;
      this.pendingErrorMessages = [];
      if (this.errorDebounceTimer) {
        clearTimeout(this.errorDebounceTimer);
        this.errorDebounceTimer = null;
      }
      return this.toastManager.show.error(message, options);
    }
  }

  // 添加自定义Toast
  add(options) {
    this.ensureInit();
    return this.toastManager.addToast(options);
  }

  // 移除指定Toast
  remove(id) {
    this.ensureInit();
    this.toastManager.removeToast(id);
  }

  // 清空所有Toast
  clear() {
    this.ensureInit();
    this.toastManager.clearAll();
  }

  // 确保已初始化
  ensureInit() {
    if (!this.toastManager) {
      this.init();
    }
  }

  // 销毁服务
  destroy() {
    // 清理错误防抖定时器
    if (this.errorDebounceTimer) {
      clearTimeout(this.errorDebounceTimer);
      this.errorDebounceTimer = null;
    }
    this.pendingErrorMessages = [];
    
    if (this.app) {
      this.app.unmount();
      this.app = null;
    }
    if (this.container && this.container.parentNode) {
      this.container.parentNode.removeChild(this.container);
    }
    this.container = null;
    this.toastManager = null;
  }
}

// 创建单例实例
const toastService = new ToastService();

// 便捷方法
export const toast = {
  show: (message, options) => toastService.show(message, options),
  success: (message, options) => toastService.success(message, options),
  alert: (message, options) => toastService.alert(message, options),
  error: (message, options) => toastService.error(message, options),
  add: (options) => toastService.add(options),
  remove: (id) => toastService.remove(id),
  clear: () => toastService.clear(),
  destroy: () => toastService.destroy()
};

// 导出服务实例
export default toastService; 