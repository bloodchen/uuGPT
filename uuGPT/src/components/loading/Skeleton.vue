<template>
  <div :class="containerClass">
    <div
      v-for="i in count"
      :key="i"
      :class="itemClass"
      :style="getDelay(i)"
    ></div>
  </div>
</template>

<script setup>
import { computed } from 'vue';

const props = defineProps({
  // 骨架屏数量
  count: {
    type: Number,
    default: 8
  },
  // 尺寸: sm, md, lg, xl
  size: {
    type: String,
    default: 'md',
    validator: (value) => ['sm', 'md', 'lg', 'xl'].includes(value)
  },
  // 宽度: full, 3/4, 1/2, 1/4, 5/6, 11/12, 2/3, 16
  width: {
    type: String,
    default: 'full',
    validator: (value) => ['full', '3/4', '1/2', '1/4', '5/6', '11/12', '2/3', '16'].includes(value)
  },
  // 是否显示动画
  shimmer: {
    type: Boolean,
    default: true
  },
  // 容器布局方向: column, row
  direction: {
    type: String,
    default: 'column',
    validator: (value) => ['column', 'row'].includes(value)
  },
  // 间距大小: sm, md, lg
  gap: {
    type: String,
    default: 'md',
    validator: (value) => ['sm', 'md', 'lg'].includes(value)
  },
  // 动画延迟间隔(秒)
  delayInterval: {
    type: Number,
    default: 0.1
  }
});

// 计算容器类名
const containerClass = computed(() => {
  const classes = ['skeleton-container'];
  if (props.direction === 'row') {
    classes.push('row');
  }
  if (props.gap) {
    classes.push(`gap-${props.gap}`);
  }
  return classes;
});

// 计算骨架项类名
const itemClass = computed(() => {
  const classes = ['skeleton-item'];
  classes.push(props.size);
  classes.push(`w-${props.width}`);
  if (props.shimmer) {
    classes.push('shimmer');
  }
  return classes;
});

// 计算动画延迟
const getDelay = (index) => {
  return props.shimmer
    ? { animationDelay: `${index * props.delayInterval}s` }
    : {};
};
</script>

<style scoped>
/* 样式已移入 src/styles/skeleton.css */
</style>

