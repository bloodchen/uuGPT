<!--
  Maxthon 傲游图标组件
  
  功能特性:
  - SVG图标组件
  - 可自定义尺寸
  - 响应式设计
  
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
    viewBox="0 0 24 24"
    fill="currentColor"
    xmlns="http://www.w3.org/2000/svg"
    :class="className"
  >
    <defs>
      <linearGradient
        id="maxthon-gradient"
        x1="64.75"
        y1="-7.14"
        x2="64.83"
        y2="-7.19"
        gradientTransform="matrix(256, 0, 0, -256, -16575, -1823)"
        gradientUnits="userSpaceOnUse"
      >
        <stop offset="0" stop-color="#3e539f" />
        <stop offset="1" stop-color="#58b6ac" />
      </linearGradient>
      <clipPath id="clip-path">
        <path
          id="SVGID"
          fill="none"
          d="M4.38,6.73H17.25L19.67,9v8.36h-4v-7H8.25v7H4.38Zm9.51,10.59H10V12.5h3.88Z"
        />
      </clipPath>
    </defs>
    <g id="logo_mx" data-name="logo mx">
      <g id="logo">
        <path
          id="交叉_12"
          data-name="交叉 12"
          fill="url(#maxthon-gradient)"
          d="M4.24,24A4.24,4.24,0,0,1,0,19.76V4.24A4.24,4.24,0,0,1,4.24,0H19.76A4.24,4.24,0,0,1,24,4.24V19.76A4.24,4.24,0,0,1,19.77,24H4.24Z"
        />
        <path
          id="路径_211"
          data-name="路径 211"
          fill="#fff"
          fill-rule="evenodd"
          d="M4.37,6.73H17.25L19.68,9v8.36h-4v-7H8.24v7H4.37ZM13.9,17.32H10V12.5H13.9Z"
        />
        <g clip-path="url(#clip-path)">
          <g id="组_187" data-name="组 187">
            <g id="_1802908015824" data-name=" 1802908015824">
              <path
                id="_1"
                data-name=" 1"
                fill="#818181"
                fill-rule="evenodd"
                d="M13.13,10.32H19.2l-6,.84Z"
              />
            </g>
          </g>
        </g>
      </g>
    </g>
  </svg>
</template>

<script setup>
import { computed } from "vue";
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
  if (typeof size === "string" && isNaN(parseFloat(size))) {
    return size;
  }
  // 如果是数字或纯数字字符串，转换为rem（基于16px基准）
  const numSize = typeof size === "string" ? parseFloat(size) : size;
  return `${numSize / 16}rem`;
});
</script>
