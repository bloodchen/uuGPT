<!--
  SearchIcon 搜索图标组件
  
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
      fill="currentColor"
      :class="className"
    >
      <path d="M769.365333 709.034667a384 384 0 1 0-60.330666 60.330666l156.8 156.8a42.666667 42.666667 0 0 0 60.330666-60.330666l-156.8-156.8zM469.333333 170.666667a298.666667 298.666667 0 0 1 215.082667 505.856 42.581333 42.581333 0 0 0-7.893333 7.893333A298.666667 298.666667 0 1 1 469.333333 170.666667z" p-id="15382"/>
    </svg>
  </template>
  
  <script setup>
  import { computed } from 'vue';
  // 定义组件属性
  const props = defineProps({
    // 图标尺寸
    size: {
      type: [Number, String],
      default: 24
    },
    // 自定义CSS类名
    className: {
      type: String,
      default: ''
    }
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
  