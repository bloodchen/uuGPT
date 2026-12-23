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
      fill="#94a3b8"
      xmlns="http://www.w3.org/2000/svg"
      :class="className"
    >
    <path d="M42.666667 512C42.666667 252.8 252.8 42.666667 512 42.666667s469.333333 210.133333 469.333333 469.333333-210.133333 469.333333-469.333333 469.333333S42.666667 771.2 42.666667 512z m169.301333-239.701333a384 384 0 0 0 539.733333 539.733333L211.968 272.298667z m60.330667-60.330667l539.733333 539.733333a384 384 0 0 0-539.733333-539.733333z" p-id="14268"></path>  
    </svg>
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
