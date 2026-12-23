<template>
  <span class="typing-cursor p-[0.125rem] lg:p-[0.25rem] pl-0 lg:pl-0">
    <span
      class="cursor-dot w-4 h-4 rounded-full bg-themegreen/60 animate-cursor-blink"
    ></span>
  </span>
</template>

<script setup>
// 通用的打字光标动画组件
</script>

<style scoped>
.typing-cursor {
  display: inline-flex;
  align-items: center;
  vertical-align: middle;
}

.cursor-dot {
  display: inline-block;
  vertical-align: middle;
}

@keyframes cursor-blink {
  0%,
  49% {
    opacity: 1;
  }
  50%,
  100% {
    opacity: 0;
  }
}

.animate-cursor-blink {
  animation: cursor-blink 1s infinite;
}
</style>
