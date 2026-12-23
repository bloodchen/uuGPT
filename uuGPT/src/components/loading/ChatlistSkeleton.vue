  <template>
    <Skeleton :count="1" size="md" width="1/2" />
    <div class="mt-4 flex flex-col gap-3 py-2">
      <Skeleton :count="1" size="sm" width="1/4" />
      <Skeleton :count="3" size="md" width="full" />
    </div>
  </template>

  <script setup>
  import Skeleton from './Skeleton.vue';

  // 聊天列表骨架屏组件
  // 用于在加载聊天列表时显示占位符效果
  // 使用通用 Skeleton 组件
  </script>

  <style scoped>

  </style>

