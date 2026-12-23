<!--
  Send 发送图标组件
  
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
    <path 
      d="M17.31,4.46,3.55,8.8a.19.19,0,0,0-.13.25.21.21,0,0,0,.06.1l2,1.8A.44.44,0,0,0,6,11l11.4-6.36a.09.09,0,0,0,.05-.13.1.1,0,0,0-.13-.06Zm-.53,15.36,3.75-15a.21.21,0,0,0-.15-.25.18.18,0,0,0-.16,0L7.63,12.05a.3.3,0,0,0-.11.42.27.27,0,0,0,.07.08l8.86,7.38a.21.21,0,0,0,.29,0,.2.2,0,0,0,0-.08Zm-8.46,1.1a1.55,1.55,0,0,1-.86.23,1,1,0,0,1-1-1v0L5,12.77,2.6,10.58a2,2,0,0,1-.31-2.85A2,2,0,0,1,3.35,7L19.59,2.46a2,2,0,0,1,2.5,1.42,2.1,2.1,0,0,1,0,1.14L18.49,20.19a2.06,2.06,0,0,1-2.58,1.33,1.91,1.91,0,0,1-.66-.35L11,17.64l-2.7,3.27ZM6.89,14.5l.85,4.22a.21.21,0,0,0,.24.16.2.2,0,0,0,.12-.08l1.47-1.92a.42.42,0,0,0-.06-.56l-2.28-2a.2.2,0,0,0-.29,0,.23.23,0,0,0-.05.18Z"
    />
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
