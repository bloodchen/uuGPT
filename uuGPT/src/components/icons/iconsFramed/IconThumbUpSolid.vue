<!--
  赞实心图标组件
  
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
      fill="currentColor"
      :width="iconSize"
      :height="iconSize"
      viewBox="0 0 1024 1024"
      version="1.1"
      xmlns="http://www.w3.org/2000/svg"
    >
    <path d="M522.7,202.7c-45.5,0-86.1,28.4-101.6,71.2l-59.4,163.5h-62.9l0,0c-64.8,0-117.3,52.5-117.3,117.3V704  c0,64.8,52.5,117.3,117.3,117.3h393c59.8,0,110-44.9,116.6-104.4L832,503.6c0.5-4.3,0.7-8.6,0.7-13l-0.2-7.2  c-3.8-61.9-55.1-110.2-117.1-110.2H608V288C608,240.9,569.8,202.7,522.7,202.7L522.7,202.7z M361,437.3v383.7h-65V437.3"/>    </svg>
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
  