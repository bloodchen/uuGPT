<!--
    阴影渐变图片
    用于分享预览时，显示阴影渐变效果
    用于消息内容过长时，显示阴影渐变效果

    需要从外部传入class，用于设置宽高
-->
<template>
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" preserveAspectRatio="none" width="100%" height="100%" :class="className">
        <defs>
            <linearGradient id="shadow-fade" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stop-color="#ffffff" stop-opacity="0" />
                <stop offset="80%" stop-color="#ffffff" stop-opacity="1" />
            </linearGradient>
        </defs>
        <rect x="0" y="0" width="100%" height="100%" fill="url(#shadow-fade)" />
    </svg>
  </template>
  <script setup>
  const props = defineProps({
    className: {
      type: String,
      default: 'w-full h-full',
    },
  });
</script>