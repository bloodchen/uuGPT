<!--
  Grok图标组件
  
  功能特性:
  - SVG图标组件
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
    :class="className"
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 1024 1024"
  >
    <path
      d="M417.28 641.472l276.672-204.416c13.568-10.048 32.896-6.144 39.424 9.472a227.712 227.712 0 0 1-48.896 248.448c-67.648 67.776-161.792 82.624-247.808 48.768l-94.016 43.52c134.784 92.288 298.496 69.504 400.832-32.96a309.76 309.76 0 0 0 82.752-291.84l0.256 0.192c-34.048-146.752 8.32-205.376 95.36-325.312l6.144-8.576-114.368 114.56v-0.32L417.28 641.536m-57.024 49.664c-96.768-92.608-80.064-235.84 2.496-318.4 61.056-61.12 161.024-86.08 248.384-49.408l93.824-43.392a270.72 270.72 0 0 0-63.424-34.56A311.104 311.104 0 0 0 303.36 313.472a313.856 313.856 0 0 0-67.968 338.56c35.392 86.144-22.656 147.2-81.152 208.704-20.736 21.824-41.6 43.712-58.304 66.752L360.192 691.2"
      fill="#2c2c2c"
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
