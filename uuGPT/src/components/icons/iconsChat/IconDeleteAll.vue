<!--
  Delete 删除图标组件
  
  功能特性:
  - SVG图标组件
  - 支持currentColor动态颜色
  - 可自定义尺寸
  - 响应式设计
  
  Props:
  - size: 图标尺寸 (默认16，数字会自动转换为rem，如 '1rem' 则直接使用)
  - className: 自定义CSS类名
  
  Events:
  - 无事件
  
  Slots:
  - 无插槽
-->
<template>
  <svg
    :class="className"
    viewBox="0 0 1024 1024"
    version="1.1"
    xmlns="http://www.w3.org/2000/svg"
    :width="iconSize"
    :height="iconSize"
    fill="currentColor"
  >
    <path d="M0 0h1024v1024H0z" opacity=".01" ></path>
    <path
      d="M170.666667 170.666667h682.666666v682.666666H170.666667z"
      opacity=".01"
    ></path>
    <path
      d="M810.666667 309.333333a32 32 0 0 1 0 64h-13.397334l-33.024 362.624a117.333333 117.333333 0 0 1-116.821333 106.709334H376.576a117.333333 117.333333 0 0 1-116.821333-106.709334L226.730667 373.333333H213.333333a32 32 0 0 1 0-64h597.333334zM291.029333 373.333333l32.469334 356.821334a53.333333 53.333333 0 0 0 53.077333 48.512h270.848a53.333333 53.333333 0 0 0 53.077333-48.512l32.426667-356.821334H291.072zM597.333333 181.333333a32 32 0 0 1 14.293334 3.413334l85.333333 42.666666a32 32 0 0 1-28.586667 57.173334l-78.506666-39.253334h-155.733334l-78.506666 39.253334a32 32 0 0 1-40.704-10.496l-2.218667-3.797334a32 32 0 0 1 14.336-42.922666l85.333333-42.666667A32 32 0 0 1 426.666667 181.333333h170.666666z"
    ></path>
    <path
      d="M574.72 489.386667a32 32 0 1 1 45.226667 45.226666L557.226667 597.333333l62.72 62.72a32 32 0 1 1-45.226667 45.226667L512 642.56l-62.72 62.72a32 32 0 1 1-45.226667-45.226667L466.773333 597.333333l-62.72-62.72a32 32 0 1 1 45.226667-45.226666L512 552.106667l62.72-62.72z"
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
