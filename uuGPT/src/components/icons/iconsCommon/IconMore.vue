<!--
  More 更多操作图标组件
  
  功能特性:
  - SVG图标组件
  - 支持currentColor动态颜色
  - 可自定义尺寸
  - 响应式设计
  - 表示更多操作、菜单或选项功能
  
  Props:
  - size: 图标尺寸 (默认24，数字会自动转换为rem，如 '1rem' 则直接使用)
  - className: 自定义CSS类名（兼容旧的 class）
  
  Events:
  - 无事件
  
  Slots:
  - 无插槽
-->
<template>
    <svg 
      :width="iconSize" 
      :height="iconSize"
      xmlns="http://www.w3.org/2000/svg" 
      viewBox="0 0 1024 1024" 
      fill="currentColor"
      :class="className"
    >
      <!-- 更多操作图标 - 三个圆点 -->
      <path d="M128 512a85.333333 85.333333 0 1 1 170.666667 0 85.333333 85.333333 0 0 1-170.666667 0zM426.666667 512a85.333333 85.333333 0 1 1 170.666666 0 85.333333 85.333333 0 0 1-170.666666 0zM725.333333 512a85.333333 85.333333 0 1 1 170.666667 0 85.333333 85.333333 0 0 1-170.666667 0z"/>
    </svg>
  </template>
  
  <script setup>
  import { computed } from 'vue';
  
  // 定义组件属性
  const props = defineProps({
    // 图标尺寸 (支持数字或字符串，数字会自动转换为rem单位)
    size: {
      type: [Number, String],
      default: 24
    },
    // 自定义CSS类名
    className: {
      type: String,
      default: ''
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
