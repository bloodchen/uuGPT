import { defineStore } from 'pinia'
import { ref, computed, watch } from 'vue'

export const useFramedStore = defineStore('framedStores', () => {
    const sendKey = ref('Enter');
    const lineBreakKey = ref('Shift+Enter');
    const language = ref('');
    const messages = ref([]);
    const isStreaming = ref(false);

    return {
        sendKey,
        lineBreakKey,
        language,   
        messages,
        isStreaming,
    }
}, {
    persist: {
        key: 'globalParamentStores',    // 自定义存储 key
        storage: localStorage,   // 使用 localStorage
        pick: [
            'sendKey',
            'lineBreakKey',
            'language',
        ],
    }
})