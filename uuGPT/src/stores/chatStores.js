import { defineStore } from 'pinia'
import { ref, computed, watch,toRaw } from 'vue'
import { useUserStore } from './userStores.js';



export const useChatStore = defineStore('chatStores', () => {
    // 会话列表
    const chat_list = ref([]);
    // 会话列表消息缓存，不存入localStorage，用于保存已经请求的消息列表
    const messages4chat_list = ref(new Map());
    // 当前会话id
    const current_chat_id = ref('');
    // 当前会话消息列表
    const current_message_list = ref([]);
    //当前正在接收的消息
    const current_receiving_message = ref(null);
    //当前会话模型
    const current_chat_model = ref('');
    //默认模型
    const default_chat_model = ref('');
    //保存当前sse实例与chatid的映射关系
    const sseConnections = new Map();
    //保存临时会话，用于保存新会话的临时数据
    const tempChats = ref([]);

    const aiModelList = ref([]);
    const plansInfo = ref([]);
    const limitInfo = ref({});
      
    const leftCheapTokens = computed(() => {
        const userStore = useUserStore();
        const limit = limitInfo.value[userStore.userPlanMode]?.cheapTokens ?? 0;
        const used = userStore.used_FreeTokens ?? 0;
        return Math.max(0, limit - used);
      });
      
      const leftNormalTokens = computed(() => {
        const userStore = useUserStore();
        const limit = limitInfo.value[userStore.userPlanMode]?.normalTokens ?? 0;
        const used = userStore.used_NormalTokens ?? 0;
        return Math.max(0, limit - used);
      });
      
      const leftExpensiveTokens = computed(() => {
        const userStore = useUserStore();
        const limit = limitInfo.value[userStore.userPlanMode]?.expensiveTokens ?? 0;
        const used = userStore.used_ExpensiveTokens ?? 0;
        return Math.max(0, limit - used);
      });
    function reset(){
        chat_list.value = [];
        current_chat_id.value = '';
        current_chat_model.value = '';
    }
    return {
        chat_list,
        messages4chat_list,
        current_message_list,
        current_chat_id,
        current_receiving_message,
        sseConnections,
        current_chat_model,
        default_chat_model,
        aiModelList,
        tempChats,
        plansInfo,
        limitInfo,
        leftCheapTokens,
        leftNormalTokens,
        leftExpensiveTokens,
        reset
    }
}, {
    persist: {
        key: 'chatStores',    // 自定义存储 key
        storage: localStorage,   // 使用 localStorage
        pick: [
            'chat_list',
            'current_chat_id',
            'current_chat_model',
            'default_chat_model',
            'plansInfo',
            'limitInfo',
            'aiModelList',
        ],
    }
})