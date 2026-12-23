<!--
  Cohere图标组件
  
  功能特性:
  - SVG图标组件
  - 可自定义尺寸
  - 响应式设计
-->

<template>
  <svg
    :width="iconSize"
    :height="iconSize"
    :class="className"
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 1024 1024"
  >
    <path
      d="M393.728 576.096c18.08 0 54.08-0.96 103.776-21.44 57.952-23.872 173.28-67.2 256.448-111.68 58.176-31.104 83.68-72.256 83.68-127.68A139.264 139.264 0 0 0 698.336 176H376.064A200.064 200.064 0 0 0 176 376.064c0 110.464 83.84 200.032 217.728 200.032z"
      fill="#39594D"
    ></path>
    <path
      d="M448.224 713.888a133.984 133.984 0 0 1 82.624-123.776l101.504-42.112c102.656-42.592 215.68 32.832 215.68 144a155.904 155.904 0 0 1-155.968 155.904l-109.888-0.032a133.984 133.984 0 0 1-133.952-133.984z"
      fill="#D18EE2"
    ></path>
    <path
      d="M291.328 602.496A115.328 115.328 0 0 0 176 717.824v14.912a115.328 115.328 0 0 0 230.656 0v-14.912a115.328 115.328 0 0 0-115.328-115.328z"
      fill="#FF7759"
    ></path>
  </svg>
</template>

<script setup>
import { computed } from "vue";
const props = defineProps({
  size: {
    type: [Number, String],
    default: 24,
  },
  className: {
    type: String,
    default: "",
  },
});

const iconSize = computed(() => {
  const { size } = props;
  if (typeof size === "string" && isNaN(parseFloat(size))) {
    return size;
  }
  const numSize = typeof size === "string" ? parseFloat(size) : size;
  return `${numSize / 16}rem`;
});
</script>
