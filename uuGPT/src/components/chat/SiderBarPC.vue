<template>
    <aside class="relative hidden lg:flex h-full overflow-hidden flex-shrink-0 w-64 bg-gray-100 flex-col px-3">
        <!-- 顶部工具栏 -->         
        <div class="flex justify-between items-center h-12">
          <!-- 左侧 -->
          <div class="flex">
            <button @click="toggleSidebarPC" type="button" aria-label="$t('app.closeSidebar')" 
            class="inline-flex items-center justify-center w-10 h-10 rounded-md hover:bg-gray-200"
            v-tippy="{
              content: $t('app.closeSidebar', { default: 'Close sidebar' }),
              placement: 'bottom-start'
            }"
            >
                <span class="sr-only">{{ $t('app.closeSidebar') }}</span>
                <IconSiderBar className="text-themegreen"/>
            </button>
          </div>
          <!-- 右侧 -->
          <div class="flex gap-1">
            <!-- 搜索 -->
            <button @click="openSearch" type="button" 
            v-tippy="{
              content: $t('app.search', { default: 'Search' }),
              placement: 'bottom'
            }"
            aria-label="$t('app.search')" class="inline-flex items-center justify-center w-10 h-10 rounded-md hover:bg-gray-200">
                <span class="sr-only">{{ $t('app.search') }}</span>
                <IconSearch className="text-themegreen"/>
            </button>
            <!-- 新建聊天 -->
            <button @click="newChat" type="button" aria-label="$t('app.newChat')" 
            v-tippy="{
              content: $t('app.newChat', { default: 'New chat' }),
              placement: 'bottom'
            }"
            class="inline-flex items-center justify-center w-10 h-10 rounded-md hover:bg-gray-200">
                <span class="sr-only">{{ $t('app.newChat') }}</span>
                <IconNewChat className="text-themegreen"/>
            </button>
          </div>      
        </div>

        <!-- 聊天列表 -->
        <div class="flex-1 min-h-0 overflow-y-auto scroll-fade" v-scroll-fade>
            <div v-if="globalParamentStore.isLoading_getChatList">
                <ChatlistSkeleton />
            </div>
            <div v-else>
                <SiderBarChatlist />
            </div>
        </div>
    </aside>
</template>
<script setup>
import { ref, defineEmits, defineProps, computed } from 'vue';
import { useI18n } from 'vue-i18n';
import { IconSiderBar, IconNewChat, IconSearch, IconLogin, IconSettings } from '@/components/icons';
import SiderBarChatlist from '@/components/chat/SiderBarChatlist.vue';
import { ChatlistSkeleton } from '@/components/loading';
import VueTippy from 'vue-tippy'
import 'tippy.js/dist/tippy.css'
import { useGlobalParamentStore } from '@/stores/globalParamentStores';
import { createNewChat } from '@/manages/chatManager';
const globalParamentStore = useGlobalParamentStore();


const emit = defineEmits(['hide-sidebar-pc', 'open-search'])

function toggleSidebarPC() {
    emit('hide-sidebar-pc')
}
function openSearch() {
    emit('open-search')
}
function newChat() {
    createNewChat();
}
</script>