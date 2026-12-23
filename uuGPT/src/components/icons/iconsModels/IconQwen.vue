<!--
  qwen图标组件
  
  功能特性:
  - SVG图标组件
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
    :class="className"
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 24 24"
  >
    <defs>
      <linearGradient
        :id="gradientIdQwen"
        x1="-62.7"
        y1="89.36"
        x2="-62.6"
        y2="89.26"
        gradientTransform="matrix(189.49, 0, 0, -188.88, 11883.62, 16881.59)"
        gradientUnits="userSpaceOnUse"
      >
        <stop offset="0" stop-color="#4d7fbe" />
        <stop offset="1" stop-color="#a16ea8" />
      </linearGradient>
    </defs>
    <rect
      :fill="`url(#${gradientIdQwen})`"
      x="1"
      y="1.04"
      width="22"
      height="21.93"
      rx="5.57"
    />
    <path
      fill="#fff"
      d="M12,19l-.84-1.6,4-6.83h2.25l1.82,3.09-1,1.81-1.89-.1-2.16,3.73Zm-6-3.54,1-1.59L4.8,10.16,5.93,8.39l1.8.08,3.95,6.83-1.12,2L7,17.28ZM9.27,10,8.13,8,9.9,4.89H12l.86,1.68h4.31l1,1.86-1,1.52Z"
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
// 生成实例唯一的渐变ID，避免同页多实例冲突
const gradientIdQwen = `gradientQwen-${Math.random().toString(36).slice(2, 9)}`;
</script>