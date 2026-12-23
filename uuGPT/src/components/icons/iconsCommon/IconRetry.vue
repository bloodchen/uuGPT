<!--
  Retry 重试图标组件
  
  功能特性:
  - SVG图标组件
  - 支持currentColor动态颜色
  - 可自定义尺寸
  - 响应式设计
  
  Props:
  - size: 图标尺寸 (默认24，数字会自动转换为rem，如 '1rem' 则直接使用)
  - className: 自定义CSS类名
  
  Events:
  - 无事件
  
  Slots:
  - 无插槽
-->
<template>
    <svg
      :width="iconSize"
      :height="iconSize"
      viewBox="0 0 1024 1024"
      fill="currentColor"
      xmlns="http://www.w3.org/2000/svg"
      :class="className"
    >
    <path d="M42.666667 512C42.666667 276.352 233.685333 85.333333 469.333333 85.333333a425.472 425.472 0 0 1 301.781334 125.056c27.306667 27.306667 56.533333 61.056 82.218666 92.288V170.666667a42.666667 42.666667 0 1 1 85.333334 0v256a42.666667 42.666667 0 0 1-42.666667 42.666666h-256a42.666667 42.666667 0 1 1 0-85.333333h169.386667c-29.568-37.077333-66.261333-80.938667-98.602667-113.28a341.333333 341.333333 0 1 0 86.570667 336.128 42.666667 42.666667 0 0 1 81.962666 23.637333C827.946667 808.448 663.893333 938.666667 469.333333 938.666667 233.685333 938.666667 42.666667 747.648 42.666667 512z"></path>     </svg>
  </template>
  
  <script setup>
  import { computed } from 'vue';
  // 定义组件属性
  const props = defineProps({
    // 图标尺寸
    size: {
      type: [Number, String],
      default: 24,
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
