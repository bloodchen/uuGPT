<!--
  UserAvatar 用户头像组件
  
  功能特性:
  - 优先显示服务器返回的头像
  - 支持头像缓存到本地 IndexedDB
  - 头像加载失败时自动回退到 DefaultAvatar 组件
  - 检测头像地址变更并更新缓存
  - 避免显示 HTML 默认的裂开图片
  
  Props:
  - avatarUrl: 服务器返回的头像 URL（可选）
  - email: 用户 email（可选；未登录可为 null，回退默认头像）
  - size: 头像尺寸（默认 2rem）
-->
<template>
  <div class="user-avatar-wrapper" :style="wrapperStyle">
    <!-- 尝试显示服务器头像 -->
    <img
      v-if="displayUrl && !loadError"
      :src="displayUrl"
      :alt="safeEmail ? `${safeEmail} avatar` : 'avatar'"
      class="user-avatar-img"
      @error="handleImageError"
      @load="handleImageLoad"
    />
    <!-- 加载失败或没有头像时，显示默认头像 -->
    <DefaultAvatar
      v-else
      :email="safeEmail"
      :size="size"
    />
  </div>
</template>

<script setup>
import { ref, computed, watch, onMounted, onUnmounted } from 'vue';
import DefaultAvatar from './DefaultAvatar.vue';
import { getAvatarUrl, updateAvatar } from '@/utils/avatarManager.js';

const props = defineProps({
  avatarUrl: {
    type: String,
    default: ''
  },
  /** 未登录等场景可能为 null，与 store 一致 */
  email: {
    default: '',
    validator: (v) => v == null || typeof v === 'string'
  },
  size: {
    type: String,
    default: '2rem'
  }
});

/** 供展示与 DefaultAvatar（需 string） */
const safeEmail = computed(() => (props.email == null ? '' : String(props.email)));

const displayUrl = ref(null);
const loadError = ref(false);
const previousAvatarUrl = ref('');

const wrapperStyle = computed(() => ({
  width: props.size,
  height: props.size,
  flexShrink: 0
}));

/**
 * 处理图片加载错误
 */
function handleImageError() {
  loadError.value = true;
  // 清除可能无效的 URL
  if (displayUrl.value && displayUrl.value.startsWith('blob:')) {
    URL.revokeObjectURL(displayUrl.value);
  }
  displayUrl.value = null;
}

/**
 * 处理图片加载成功
 */
function handleImageLoad() {
  loadError.value = false;
}

/**
 * 加载头像
 */
async function loadAvatar() {
  if (!props.avatarUrl || props.avatarUrl === '') {
    displayUrl.value = null;
    loadError.value = false;
    return;
  }

  // 保存旧的 URL（在更新之前）
  const oldUrl = previousAvatarUrl.value;
  
  // 如果 URL 变更，更新缓存
  if (props.avatarUrl !== oldUrl) {
    // 清理旧的 Blob URL
    if (displayUrl.value && displayUrl.value.startsWith('blob:')) {
      URL.revokeObjectURL(displayUrl.value);
    }
    
    try {
      // 更新头像（处理 URL 变更），传递正确的参数顺序：newUrl, oldUrl
      const url = await updateAvatar(props.avatarUrl, oldUrl);
      displayUrl.value = url;
      loadError.value = false;
      // 更新 previousAvatarUrl 为新的 URL
      previousAvatarUrl.value = props.avatarUrl;
    } catch (error) {
      loadError.value = true;
      displayUrl.value = null;
      // 即使失败也更新 previousAvatarUrl，避免重复尝试
      previousAvatarUrl.value = props.avatarUrl;
    }
  } else {
    // URL 未变更，尝试从缓存获取
    try {
      const url = await getAvatarUrl(props.avatarUrl);
      displayUrl.value = url;
      loadError.value = false;
    } catch (error) {
      loadError.value = true;
      displayUrl.value = null;
    }
  }
}

// 监听 avatarUrl 变化
watch(() => props.avatarUrl, () => {
  loadAvatar();
}, { immediate: true });

// 组件挂载时加载头像
onMounted(() => {
  loadAvatar();
});

// 组件卸载时清理 Blob URL
onUnmounted(() => {
  if (displayUrl.value && displayUrl.value.startsWith('blob:')) {
    URL.revokeObjectURL(displayUrl.value);
  }
});
</script>

<style scoped>
.user-avatar-wrapper {
  display: inline-block;
  position: relative;
}

.user-avatar-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  border-radius: 50%;
  display: block;
}
</style>

