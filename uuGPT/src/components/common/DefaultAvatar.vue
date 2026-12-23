<!--
  DefaultAvatar 默认头像组件
  
  功能特性:
  - 基于email生成一致性默认头像
  - 当有email时显示首字母
  - 当email为空时显示默认头像
  - 支持多种尺寸
  - 使用哈希算法确保相同email生成相同颜色
  - 响应式设计
  - 使用项目统一的图标风格
  
  Props:
  - email: 用户 email（可选；空或 null 时显示默认图标）
  - size: 头像尺寸（默认2rem）
  
  Events:
  - 无事件
  
  Slots:
  - 无插槽
-->
<template>
    <div class="default-avatar" :style="avatarStyle">
      <svg 
  
        viewBox="0 0 60 60" 
        xmlns="http://www.w3.org/2000/svg"
        class="rounded-full"
      >
        <circle cx="30" cy="30" r="30" :fill="backgroundColor" />
        
        <!-- 当有email时显示首字母 -->
        <text 
          v-if="hasEmail"
          x="30" 
          y="30" 
          font-size="30"
          font-family="system-ui, -apple-system, sans-serif" 
          font-weight="500"
          text-anchor="middle" 
          dominant-baseline="central"
          fill="white"
          class="select-none"
        >
          {{ displayLetter }}
        </text>
        
        <!-- 当没有email时显示用户图标 -->
        <g v-else transform="translate(18, 18)" fill="white">
          <IconUserDefault />
        </g>
      </svg>
    </div>
  </template>
  
<script setup>
import { computed,onMounted } from 'vue';
import { IconUserDefault } from '@/components/icons';

const avatarColors = [
  // 红色系
  '#dc2626', // red-600
  '#ef4444', // red-500
  '#f87171', // red-400

  // 橙色系
  '#ea580c', // orange-600
  '#f97316', // orange-500
  '#fb923c', // orange-400

  // 琥珀色系
  '#d97706', // amber-600
  '#f59e0b', // amber-500
  '#fbbf24', // amber-400

  // 黄色系
  '#ca8a04', // yellow-600
  '#eab308', // yellow-500

  // 青柠色系
  '#65a30d', // lime-600
  '#84cc16', // lime-500
  '#a3e635', // lime-400

  // 绿色系
  '#16a34a', // green-600
  '#22c55e', // green-500
  '#4ade80', // green-400

  // 翡翠色系
  '#059669', // emerald-600
  '#10b981', // emerald-500
  '#34d399', // emerald-400

  // 蓝绿色系
  '#0891b2', // cyan-600
  '#06b6d4', // cyan-500
  '#22d3ee', // cyan-400

  // 天蓝色系
  '#0284c7', // sky-600
  '#0ea5e9', // sky-500
  '#38bdf8', // sky-400

  // 蓝色系
  '#2563eb', // blue-600
  '#3b82f6', // blue-500
  '#60a5fa', // blue-400

  // 靛青色系
  '#4f46e5', // indigo-600
  '#6366f1', // indigo-500
  '#818cf8', // indigo-400

  // 紫罗兰系
  '#7c3aed', // violet-600
  '#8b5cf6', // violet-500
  '#a78bfa', // violet-400

  // 紫色系
  '#9333ea', // purple-600
  '#a855f7', // purple-500
  '#c084fc', // purple-400

  // 紫红色系
  '#c026d3', // fuchsia-600
  '#d946ef', // fuchsia-500
  '#e879f9', // fuchsia-400

  // 粉色系
  '#db2777', // pink-600
  '#ec4899', // pink-500
  '#f472b6', // pink-400

  // 玫瑰色系
  '#e11d48', // rose-600
  '#f43f5e', // rose-500
  '#fb7185', // rose-400

  // 板岩色系
  '#475569', // slate-600
  '#64748b', // slate-500

  // 灰色系
  '#4b5563', // gray-600
  '#6b7280', // gray-500

  // 锌色系
  '#52525b', // zinc-600
  '#71717a', // zinc-500

  // 中性色系
  '#525252', // neutral-600
  '#737373', // neutral-500

  // 石色系
  '#57534e', // stone-600
  '#78716c', // stone-500

  // 深色调（适合浅色文字）
  '#1e293b', // slate-800
  '#374151', // gray-700
  '#44403c', // stone-700
  '#365314', // lime-800
  '#166534', // green-800
  '#164e63', // cyan-800
  '#1e40af', // blue-700
  '#5b21b6', // violet-800
  '#86198f', // fuchsia-800
  '#be185d'  // pink-700
];

const props = defineProps({
  /** 未登录等场景可能为 null */
  email: {
    default: '',
    validator: (v) => v == null || typeof v === 'string'
  },
  size: {
    type: String,
    default: '2rem'
  }
});

const safeEmail = computed(() => (props.email == null ? '' : String(props.email)));

const hasEmail = computed(() => safeEmail.value.trim() !== '');

const displayLetter = computed(() => {
  if (!hasEmail.value) return '';
  return safeEmail.value.charAt(0).toUpperCase();
});

const backgroundColor = computed(() => getColorFromEmail(safeEmail.value));

const avatarStyle = computed(() => ({
  width: props.size,
  height: props.size
}));

function getColorFromEmail(email) {
  if (!email || email.trim() === '') return '#6b7280';

  let hash = 0;
  for (let i = 0; i < email.length; i++) {
    const char = email.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash;
  }

  hash = Math.abs(hash);

  const colorIndex = hash % avatarColors.length;
  return avatarColors[colorIndex];
}
</script>
  
  <style scoped>
  .default-avatar {
    display: inline-block;
    flex-shrink: 0;
  }
  
  .select-none {
    user-select: none;
    -webkit-user-select: none;
    -moz-user-select: none;
    -ms-user-select: none;
  }
  </style>
  