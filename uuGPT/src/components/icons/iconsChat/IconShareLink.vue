<!--
  分享链接图标组件
  
  功能特性:
  - SVG图标组件
  - 支持currentColor动态颜色
  - 可自定义尺寸
  - 响应式设计
  
  Props:
  - size: 图标尺寸 (默认24，数字会自动转换为rem，如 '1rem' 则直接使用)
  - className: 自定义CSS类名
  
-->
<template>
    <svg
      :width="iconSize"
      :height="iconSize"
      fill="currentColor"
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      :class="className"
    >
    <path d="M2.53,19.78a4,4,0,0,1,0-5.71L6.58,10a4,4,0,0,1,5.72,0l.12.13.07.06a1.16,1.16,0,0,1,.16.21v0h0a1,1,0,0,1-1.32,1.3s-.27-.22-.41-.36h0a2.1,2.1,0,0,0-3,0H8l-4.06,4a2.12,2.12,0,0,0,0,3h0a2.12,2.12,0,0,0,3,0l2.35-2.35a.18.18,0,0,1,.21,0,3.12,3.12,0,0,0,1.83.22.2.2,0,0,1,.19.33L8.24,19.79a4.06,4.06,0,0,1-5.72,0Zm16.11-5.4a.2.2,0,0,0,.19-.19v-2l3.38,3.39a.6.6,0,0,1,0,.84l-3.38,3.42v-2a.21.21,0,0,0-.2-.21,6.8,6.8,0,0,0-5.29,2.16A.2.2,0,0,1,13,19.6C13.39,18,14.69,14.49,18.64,14.38ZM8.33,14l-.13-.13-.07-.06A.8.8,0,0,1,8,13.58l0,0H8a1,1,0,0,1,1.32-1.3s.28.22.41.36h0a2.1,2.1,0,0,0,3,0h0l4.06-4.06a2.11,2.11,0,0,0,0-3h0a2.11,2.11,0,0,0-3,0L11.31,8a3.24,3.24,0,0,0-2-.26.2.2,0,0,1-.18-.33l3.21-3.22A4.05,4.05,0,0,1,18.1,9.93L14.05,14a4,4,0,0,1-5.72,0Z"/></svg>
  </template>
  
  <script setup>
  import { computed } from 'vue';
  // 定义组件属性
  const props = defineProps({
    // 图标尺寸
    size: {
      type: [Number, String],
      default: 16,
    },
    // 自定义CSS类名
    className: {
      type: String,
      default: "",
    },
  });
  
  // 将尺寸转换为rem单位
  const iconSize = computed(() => {
    const { size } = props;
    // 如果已经是字符串且包含单位（如 '1rem', '24px'），直接返回
    if (typeof size === 'string' && isNaN(parseFloat(size))) {
      return size;
    }
    // 如果是数字或纯数字字符串，转换为rem（基于16px基准）
    const numSize = typeof size === 'string' ? parseFloat(size) : size;
    return `${numSize / 16}rem`;
  });
  </script>