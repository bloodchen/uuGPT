<template>
  <div class="h-full">
    <!-- 新聊天 -->
    <div v-if="globalParamentStore.isNewchat" class="relative mt-2 first:mt-0 last:mb-3">
      <div @click="createNewChat"
        class="no-draggable group relative rounded-lg bg-themegreyhover2 hover:bg-themegreyhover cursor-pointer  text-sm font-medium text-gray-800">
        <span class="flex items-center gap-2 pl-3 py-2">
          <div class="relative grow overflow-hidden whitespace-nowrap">
            {{ $t("app.newChat") }}
          </div>
        </span>
      </div>
    </div>
    <!-- 聊天列表 -->
    <transition-group name="fade-slide" tag="div">
      <!-- 日期循环开始 -->
      <div v-for="(item, index) in chatStore.chat_list" :key="index">
        <!-- 组标题 -->
        <div v-if="shouldShowGroupHeader(item, index)"
          class="px-3 py-1 text-xs text-gray-500 select-none font-semibold mb-1 mt-5">
          {{ $t(`app.date.${getGroupKey(item.tm)}`) }}
        </div>
        <!-- 聊天项循环开始 -->
        <div
        @click="selectChat(item)"
        @touchstart="handleTouchStart(item, $event)"
        @mouseenter="hoveredChatId = item.cid"
        @mouseleave="hoveredChatId = null"
           :class="{'hover:bg-themegreyhover2 bg-themegreyhover2': chatStore.current_chat_id == item.cid }"
          class="group relative rounded-lg hover:bg-themegreyhover cursor-pointer text-sm font-medium text-gray-800 touch-manipulation">
          <!-- 聊天项 -->
          <span class="flex items-center gap-2" :class="{ 'py-2 pl-3': editingId !== item.cid }">
            <div class="relative grow overflow-hidden whitespace-nowrap">
              <!-- 正常标题 -->
              <template v-if="editingId !== item.cid">
                <span class="">{{ item.name }}</span>
              </template>
              <!-- 编辑中标题 -->
              <template v-else>
                <input 
                :ref='(el) => setEditingTitleRef(item.cid, el)'
                v-model="editingTitle" 
                @keyup.enter="confirmEditTitle(item)" 
                @keyup.esc="cancelEditTitle"
                @blur="cancelEditTitle"
                class="w-full bg-transparent outline-none border border-2 border-themegreen py-2 pl-3 bg-white rounded-lg" />
              </template>
            </div>
            <!-- 菜单/提交按钮（编辑态显示提交） -->
            <button 
            v-if="editingId === item.cid && !isLoading_rename[item.cid]" 
            type="button" 
            class="px-2 py-1" 
            @mousedown.prevent
            @click.stop="confirmEditTitle(item)">
              <IconCheck size="20" className="text-themegreen" />
            </button>
            <div v-else-if="isLoading_rename[item.cid]" class="px-2 py-1">
              <IconLoading size="20" className="text-gray-500" />
            </div>
            <button v-else-if="hoveredChatId === item.cid || menuOpenId === item.cid" type="button" v-tippy="{
              content: $t('app.options', { default: 'Options' }),
              placement: 'bottom'
            }" class="px-2 py-1 text-gray-500 hover:text-gray-700" @click.stop="toggleMenu(item)">
              <IconMore size="16" className="text-gray-500 group-hover:text-gray-700" />
            </button>
            <div v-else class="px-2 py-1 flex-shrink-0 flex items-center justify-center" style="width: 1px;">
              <IconMore size="16" className="opacity-0" />
            </div>
          </span>
          <!-- 聊天项右键菜单：更多操作 -->
          <div v-if="menuOpenId === item.cid"
            class="absolute right-0 -mt-1 py-2 top-full z-10 w-32 bg-white shadow-md rounded-lg border border-gray-200"
            @click.stop>
            <div class="px-3 py-2 text-sm hover:bg-gray-100 rounded-lg cursor-pointer flex items-center gap-2"
              @click.stop="startEditTitle(item)">
              <span class="w-5 h-5 p-[0.125rem]">
                <IconEdit size="16" className="text-gray-500 group-hover:text-gray-700" />
              </span>
              <span class="whitespace-nowrap">{{ $t("app.rename") }}</span>
            </div>
            <div class="px-3 py-2 text-sm hover:bg-gray-100 rounded-lg cursor-pointer flex items-center gap-2"
              @click.stop="removeItem(item)">
              <span class="w-5 h-5">
                <IconDelete size="20" className="text-gray-500 group-hover:text-gray-700" />
              </span>
              <span class="whitespace-nowrap">{{ $t("app.delete") }}</span>
            </div>
          </div>
        </div>
        <!-- 聊天项循环结束 -->
      </div>
      <!-- 日期循环结束 -->
    </transition-group>


    <!-- 聊天列表结束 -->
  </div>
</template>
<script setup>
import { ref, onMounted, onBeforeUnmount, nextTick,watch } from 'vue';
import { IconMore, IconEdit, IconDelete, IconCheck, IconLoading } from '@/components/icons';
import { useI18n } from 'vue-i18n';
import { useChatStore } from "@/stores/chatStores";
import { useGlobalParamentStore } from "@/stores/globalParamentStores";
import { useUserStore } from "@/stores/userStores";
import { getChatListData, switchChat, deleteChatData, renameChat, getNewMessageTitle, createNewChat } from '@/manages/chatManager'
import { eventBus,EventTypes } from '@/manages/eventManager.js';
import VueTippy from 'vue-tippy'
import 'tippy.js/dist/tippy.css'
const chatStore = useChatStore();
const globalParamentStore = useGlobalParamentStore();
const userStore = useUserStore();
const { t, locale } = useI18n();
const emit = defineEmits(['select-chat']);
const today = new Date().setHours(0, 0, 0, 0);
const yesterday = today - 24 * 60 * 60 * 1000;
const month = new Date(new Date().getFullYear(), new Date().getMonth(), 1).getTime();
const isLoading_rename = ref({});

// 菜单与编辑逻辑
const menuOpenId = ref(null);
const editingId = ref(null);
const editingTitle = ref('');
const hoveredChatId = ref(null);
onMounted(() => {
  eventBus.on(EventTypes.NEW_CHAT_START, (cid) => {
    chatStore.chat_list.unshift({
          cid: cid,
          name: t('app.newChat'),
          tm: new Date().getTime(),
          ai: chatStore.current_chat_ai,
          model: chatStore.current_chat_model,
        });
        isLoading_rename.value[cid] = true;
  });

  eventBus.on(EventTypes.NEW_CHAT_END, ({ error,cid,name }) => {
    if(error){
      isLoading_rename.value[cid] = false;
      //删除tempCid的聊天
      chatStore.chat_list = chatStore.chat_list.filter(item => item.cid !== cid);
      if(chatStore.current_chat_id == cid){
        globalParamentStore.isNewchat = true;
        chatStore.current_chat_id = cid;
      }
      return;
    }
    if(name!=''){
      chatStore.chat_list.find(item => item.cid === cid).name = name;
      isLoading_rename.value[cid] = false;
    }else{
      getNewMessageTitle(cid).finally(()=>{isLoading_rename.value[cid] = false;});
    }
    

      // setTimeout(() => {

      // }, 2000);
    
});

  document.addEventListener('click', handleDocumentClick);
});

onBeforeUnmount(() => {
  
  document.removeEventListener('click', handleDocumentClick);
  eventBus.off(EventTypes.NEW_CHAT_START);
  eventBus.off(EventTypes.NEW_CHAT_END);
});




function toggleMenu(item) {
  menuOpenId.value = menuOpenId.value === item.cid ? null : item.cid;
}

// 开始编辑标题
function startEditTitle(item) {
  editingId.value = item.cid;
  editingTitle.value = item.name;
  menuOpenId.value = null;
}

// 确认编辑标题
function confirmEditTitle(item) {
  if(editingTitle.value !== item.name){
    isLoading_rename.value[item.cid] = true;
    renameChat(item.cid, editingTitle.value)
    .finally(()=>{
      isLoading_rename.value[item.cid] = false;
    });
  }
  editingId.value = null;
}

// 取消编辑标题（不保存变更）
function cancelEditTitle() {
  editingId.value = null;
}

function removeItem(item) {
  deleteChatData(item.cid);
  menuOpenId.value = null;
}

function setEditingTitleRef(cid,el){
  nextTick(()=>{
    if(el)el.select();
  })
}

// 点击菜单外部关闭菜单
function handleDocumentClick() {
  if (menuOpenId.value !== null) menuOpenId.value = null;
}

// 处理触摸事件（iOS 兼容）
function handleTouchStart(item, event) {
  // 阻止默认行为，避免触发 hover 状态
  event.preventDefault();
  // 直接触发选择
  selectChat(item);
}


function selectChat(item){
  if(item.cid == chatStore.current_chat_id) return;
  emit('select-chat', item.cid);
  switchChat(item.cid);
}
function shouldShowGroupHeader(chat, index) {
  if (index == 0) {
    return true;
  }
  const prevChat = chatStore.chat_list[index - 1];
  return getGroupKey(chat.tm) !== getGroupKey(prevChat.tm);
}
// 获取分组键（用于判断是否在同一组）
function getGroupKey(tm) {
  tm = Number(tm);
  const chatDate = new Date(tm).setHours(0, 0, 0, 0);
  if (chatDate >= today){
    return 'today';
  }if (chatDate >= yesterday){
    return 'yesterday';
  }if (tm >= month){
    return 'oneWeekAgo';
  }
  return 'oneMonthAgo';
}

</script>

<style scoped>
.fade-slide-leave-active {
  transition: all 180ms ease-in;
}
.touch-manipulation {
  touch-action: manipulation;
}
.fade-slide-leave-to {
  opacity: 0;
  transform: translateY(4px);
}
</style>