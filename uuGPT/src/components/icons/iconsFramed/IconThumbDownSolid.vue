<!--
  踩实心图标组件
  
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
    <path d="M522.7,821.3c47.1,0,85.3-38.2,85.3-85.3v-85.3h107.3c62,0,113.3-48.3,117.1-110.2l0.2-7.2c0-4.3-0.2-8.7-0.7-13L808.2,307  c-6.6-59.4-56.8-104.4-116.6-104.4h-393c-64.8,0-117.3,52.5-117.3,117.3v149.3c0,64.8,52.5,117.3,117.3,117.3l0,0h62.9L421,750.2  C436.6,792.9,477.2,821.3,522.7,821.3L522.7,821.3z M296,586.8V203.1h65v383.7"/>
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
  