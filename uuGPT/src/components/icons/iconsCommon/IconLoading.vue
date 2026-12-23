<!--
  Loading 加载图标组件
  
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
      xmlns="http://www.w3.org/2000/svg"
      :class="className"
      class="animate-spin"
    >
    <path
        d="M512 85.333333c235.648 0 426.666667 191.018667 426.666667 426.666667s-191.018667 426.666667-426.666667 426.666667S85.333333 747.648 85.333333 512 276.352 85.333333 512 85.333333z m0 128a298.666667 298.666667 0 1 0 0 597.333334 298.666667 298.666667 0 0 0 0-597.333334z"
        fill-opacity=".2"
        fill="currentColor"
      ></path>
      <path
        d="M813.696 813.696c166.613333-166.613333 166.613333-436.778667 0-603.392-166.613333-166.613333-436.778667-166.613333-603.392 0A64 64 0 0 0 300.8 300.8a298.666667 298.666667 0 1 1 422.4 422.4 64 64 0 0 0 90.496 90.496z"
        fill="currentColor"
      ></path>
    </svg>
  </template>
  
  <script setup>
  import { computed } from 'vue';
  // 定义组件属性
  const props = defineProps({
    // 图标尺寸
    size: {
      type: [Number, String],
      default: 20,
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