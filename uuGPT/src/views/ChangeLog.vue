<template>
  <DocumentLayout>
    <div class="document-page">
      <MarkdownContent doc-type="changelog" />
    </div>
  </DocumentLayout>
</template>

<script setup>
import { onMounted } from 'vue';
import DocumentLayout from '@/components/home/DocumentLayout.vue'
import MarkdownContent from '@/components/common/MarkdownContent.vue'
import { useGlobalParamentStore } from '@/stores/globalParamentStores.js';
const globalParamentStore = useGlobalParamentStore();
onMounted(() => {
  globalParamentStore.isLoading = false;
})
</script>

<style scoped>
.document-page {
  width: 100%;
  min-height: calc(100vh - 200px);
}
</style>