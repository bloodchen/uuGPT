<!--
  Mistral图标组件
  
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
      d="M196.608 174.08h135.168v135.168H196.608V174.08zM737.28 174.08h135.168v135.168H737.28V174.08z"
      fill="#FECE00"
      p-id="27830"
    ></path>
    <path
      d="M196.608 309.248h135.168v135.168H196.608v-135.168z"
      fill="#FFA301"
      p-id="27831"
    ></path>
    <path
      d="M196.608 579.584h135.168v135.168H196.608v-135.168zM466.944 579.584h135.168v135.168h-135.168v-135.168zM737.28 579.584h135.168v135.168H737.28v-135.168z"
      fill="#FE4900"
      p-id="27832"
    ></path>
    <path
      d="M602.112 309.248H737.28v135.168h-135.168v-135.168z"
      fill="#FFA301"
      p-id="27833"
    ></path>
    <path
      d="M196.608 444.416h135.168v135.168H196.608v-135.168z"
      fill="#FF6F00"
      p-id="27834"
    ></path>
    <path
      d="M196.608 714.752h135.168v135.168H196.608v-135.168zM737.28 714.752h135.168v135.168H737.28v-135.168z"
      fill="#FE0107"
      p-id="27835"
    ></path>
    <path
      d="M602.112 444.416H737.28v135.168h-135.168v-135.168z"
      fill="#FF6F00"
      p-id="27836"
    ></path>
    <path
      d="M331.776 309.248h135.168v135.168h-135.168v-135.168zM737.28 309.248h135.168v135.168H737.28v-135.168z"
      fill="#FFA301"
      p-id="27837"
    ></path>
    <path
      d="M331.776 444.416h135.168v135.168h-135.168v-135.168zM737.28 444.416h135.168v135.168H737.28v-135.168zM466.944 444.416h135.168v135.168h-135.168v-135.168z"
      fill="#FF6F00"
      p-id="27838"
    ></path>
    <path
      d="M151.552 174.08h45.056v675.84H151.552v-675.84zM692.224 174.08H737.28v135.168h-45.056V174.08zM557.056 309.248h45.056v135.168h-45.056v-135.168zM421.888 579.584h45.056v135.168h-45.056v-135.168zM692.224 579.584H737.28v270.336h-45.056V579.584z"
      fill="#191D1D"
      p-id="27839"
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
