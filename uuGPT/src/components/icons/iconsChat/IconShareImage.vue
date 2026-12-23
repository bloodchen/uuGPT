
<!--
  分享图片图标组件
  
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
    <path d="M3.71,18.13c0-.57.47-1,1-2l2.48-4A1,1,0,0,1,8.65,12l.16.16,1.13,1.45a.61.61,0,0,0,1-.07l2.86-5a1,1,0,0,1,1.73,0L16.92,11a.61.61,0,0,0,.79.24,10.39,10.39,0,0,1,3.51-.86.61.61,0,0,0,.59-.6V6.52a3,3,0,0,0-3-3H4.88a3,3,0,0,0-3,3v11a3,3,0,0,0,3,3h6.19a.64.64,0,0,0,.62-.6v-.22A.72.72,0,0,0,11,19H5.06C4.51,19,3.71,18.68,3.71,18.13ZM6.11,6.52h0A1.24,1.24,0,1,1,4.87,7.77,1.23,1.23,0,0,1,6.11,6.53Z"/><path d="M22.29,16.44a.62.62,0,0,0,0-.86L18.91,12.2v2a.2.2,0,0,1-.19.2C14.39,14.5,13.25,18.72,13,20a.09.09,0,0,0,.17.07,6.84,6.84,0,0,1,5.55-2.44.21.21,0,0,1,.19.2v2Z"/></svg>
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