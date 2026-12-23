<!--
  gemini图标组件
  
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
      <radialGradient
        :id="gradientId"
        cx="1.48"
        cy="55.83"
        r="0.08"
        gradientTransform="matrix(-51.53, 122.06, 121.7, 51.69, -6703.2, -3060.1)"
        gradientUnits="userSpaceOnUse"
      >
        <stop offset="0" stop-color="#efe7e1" />
        <stop offset="0.29" stop-color="#e9e4e1" />
        <stop offset="1" stop-color="#228bca" />
      </radialGradient>
    </defs>
        <path
          fill="#fff"
          d="M6.57,22.75a5.34,5.34,0,0,1-5.32-5.34V6.59A5.34,5.34,0,0,1,6.57,1.25H17.43a5.34,5.34,0,0,1,5.32,5.34V17.41a5.34,5.34,0,0,1-5.32,5.34Z"
        />
        <path
          fill="#f2f2f3"
          d="M17.43,1.5A5.09,5.09,0,0,1,22.5,6.59V17.41a5.09,5.09,0,0,1-5.07,5.09H6.57A5.09,5.09,0,0,1,1.5,17.41V6.59A5.09,5.09,0,0,1,6.57,1.5H17.43m0-.5H6.57A5.58,5.58,0,0,0,1,6.59V17.41A5.58,5.58,0,0,0,6.57,23H17.43A5.58,5.58,0,0,0,23,17.41V6.59A5.58,5.58,0,0,0,17.43,1Z"
        />
      <path
        id="Path_4238"
        data-name="Path 4238"
        :fill="`url(#${gradientId})`"
        d="M19.67,12A8.2,8.2,0,0,0,12,19.69h0A8.18,8.18,0,0,0,4.33,12v0A8.17,8.17,0,0,0,12,4.31h0A8.18,8.18,0,0,0,19.67,12v0Z"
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
const gradientId = `gradientGemini-${Math.random().toString(36).slice(2, 9)}`;
</script>
