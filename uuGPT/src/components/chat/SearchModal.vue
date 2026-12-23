<template>
  <teleport to="body">
    <transition name="fade">
      <div
        class="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm w-screen flex items-end md:items-center justify-center"
        :style="{ height: '100dvh' }"
        @click="emit('close')">
        <div role="dialog"
          class="relative w-full md:w-[40rem] rounded-t-2xl md:rounded-2xl bg-white shadow-md text-sm md:text-base flex flex-col"
          :style="{
            height: '85dvh',
            maxHeight: 'calc(100dvh - 2rem)',
            paddingBottom: 'env(safe-area-inset-bottom)'
          }"
          @click.stop>
          <!-- 固定的关闭按钮区域 -->
          <div class="absolute top-3 right-3">
            <button
              class="p-2 rounded-full hover:bg-gray-100 active:scale-95 transition-colors duration-200 text-textmain/40 z-10"
              @click="emit('close')">
              <IconClose size="20" class="text-textmain/40" />
            </button>
          </div>
          <!-- 固定的搜索输入区域 -->
          <div class="flex-shrink-0 border-b border-token-border-light pt-5 pb-4 flex items-center">
            <span class="pl-4 md:pl-6 pr-13 mr-3">
              <IconSearch class="text-gray-400" />
            </span>
            <input type="text" v-model="searchQuery"
              class="w-[calc(100%-3rem)] border-none bg-transparent placeholder:text-token-text-tertiary focus:border-transparent focus:outline-none focus:ring-0"
              :placeholder="$t('app.search') + '...'" />
          </div>
          <!-- 可以滚动的搜索结果列表 -->
          <div class="flex-1 overflow-hidden p-2 ">
            <div class="h-full overflow-y-auto" v-if="!showSearchResults">
              <ol>
                <li @click="createNewChat">
                  <div class="cursor-pointer group relative flex items-center rounded-lg px-4 py-3 hover:bg-gray-200">
                    <IconNewChat class="text-themegreen" />
                    <div class="relative grow overflow-hidden whitespace-nowrap pl-4">
                      <span class="text-sm">{{ $t("app.newChat") }}</span>
                    </div>
                  </div>
                </li>
                <li>
                  <div class="group relative my-2 px-4 py-2 text-xs font-medium leading-4 text-[themegrey]">
                    {{ $t("app.latestChats") }}
                  </div>
                </li>
                <li v-for="chat in chatlist" :key="chat.dateKey" @click="selectChat(chat.cid)">
                  <div
                    class="cursor-pointer hover:bg-gray-200 rounded-lg my-2 px-4 py-2 text-xs font-medium leading-4 text-[themegrey] flex items-center">
                    <IconDialogue class="text-themegreen" />
                    <div class="overflow-hidden whitespace-nowrap pl-4">
                      {{ chat.name }}
                    </div>
                  </div>
                </li>
              </ol>
            </div>
            <div v-else-if="showSearchResults && resultChatList.length === 0"
              class="text-center mt-10 flex flex-col items-center justify-center gap-2">
              <PlaceholderNoData size="160" class="text-textmain/40" />
              <div class="text-sm text-[themegrey]">
                {{ $t("app.noSearchResult") }}
              </div>
            </div>
            <div v-else-if="showSearchResults && resultChatList.length > 0" class="h-full overflow-y-auto">
              <ol>
                <li>
                  <div class="group relative my-2 px-4 py-2 text-xs font-medium leading-4 text-[themegrey]">
                    {{ $t("app.searchResults") }}
                  </div>
                </li>
                <li v-for="chat in resultChatList" :key="chat.cid" @click="selectChat(chat.cid)">
                  <div
                    class="cursor-pointer hover:bg-gray-200 rounded-lg my-2 px-4 py-2 text-xs font-medium leading-4 text-[themegrey] flex items-center">
                    <IconDialogue class="text-themegreen" />
                    <div class="overflow-hidden whitespace-nowrap pl-4">
                      {{ chat.name }}
                    </div>
                  </div>
                </li>
              </ol>
            </div>
          </div>
        </div>
      </div>
    </transition>
  </teleport>
</template>
<script setup>
import { ref, defineProps, defineEmits, watch,onMounted } from "vue";
import { useI18n } from "vue-i18n";
import {
  IconClose,
  IconSearch,
  IconDialogue,
  IconNewChat,
  PlaceholderNoData,
} from "@/components/icons";
import { useTippy } from "vue-tippy";
import { createNewChat, switchChat } from "@/manages/chatManager";
import { useChatStore } from "@/stores/chatStores";
const chatStore = useChatStore();
const { t, locale } = useI18n();
const emit = defineEmits(["close", "newChat"]);

const searchQuery = ref('');

const showSearchResults = ref(false);
const resultChatList = ref([]);

// 最近聊天列表 假数据
const chatlist = ref([]);
watch(searchQuery, (newValue) => {
  if (newValue !== '') {
    resultChatList.value = chatStore.chat_list.filter(item => item.name.includes(newValue));
    showSearchResults.value = true;
  } else {
    showSearchResults.value = false;
  }
});

onMounted(() => {
  console.log('[SearchModal] onMounted',chatStore.current_message_list);
  //把chatStore.chat_list前20条数据添加到chatlist中
  chatStore.chat_list.slice(0, 20).forEach(item => {
    chatlist.value.push(item);
  });
});

function selectChat(cid){
  switchChat(cid);
  emit('close');
}
</script>
