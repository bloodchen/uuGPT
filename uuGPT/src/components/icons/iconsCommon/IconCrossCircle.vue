<!--
  CrossCircle 交叉圆图标组件
  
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
  <path d="M353.834667 353.834667a42.666667 42.666667 0 0 1 60.330666 0L512 451.669333l97.834667-97.834666a42.666667 42.666667 0 1 1 60.330666 60.330666L572.330667 512l97.834666 97.834667a42.666667 42.666667 0 0 1-60.330666 60.330666L512 572.330667l-97.834667 97.834666a42.666667 42.666667 0 0 1-60.330666-60.330666L451.669333 512 353.834667 414.165333a42.666667 42.666667 0 0 1 0-60.330666z" p-id="14223"></path><path d="M42.666667 512C42.666667 252.8 252.8 42.666667 512 42.666667s469.333333 210.133333 469.333333 469.333333-210.133333 469.333333-469.333333 469.333333S42.666667 771.2 42.666667 512z m469.333333-384a384 384 0 1 0 0 768 384 384 0 0 0 0-768z"></path>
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

