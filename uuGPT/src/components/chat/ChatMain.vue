<template>
  <template v-if="!globalParamentStore.isLoading_getMessagesList">
    <!-- 消息列表    -->
    <template v-if="chatStore.current_message_list.length > 0">
      <div class="flex-1 h-[calc(100%-3rem)] bg-white">
        <div class="h-full flex flex-col">
          <div ref="messageListRef" class="flex-1 w-full overflow-y-auto pt-4 pb-4 scroll-fade" v-scroll-fade="{ position: 'bottom' }">
            <div class="max-w-3xl mx-auto gap-4 flex flex-col px-4 min-w-0">
              <div v-for="(message, index) in chatStore.current_message_list" :key="`${message.cid}-${message.mid}-${message.role}-${index}`" class="min-w-0">
                <!-- 用户消息 -->
                <template v-if="message.role === 'user'">
                  <div class="flex flex-row justify-end py-1 w-full h-auto rounded-xl min-w-0" :class="{
                    'bg-gray-100 justify-between':
                    globalParamentStore.isShareOn,
                  }">
                    <!-- 分享模式下，用户消息旁边的复选框 -->
                    <div v-if="globalParamentStore.isShareOn"
                      class="pl-4 flex-shrink-0 py-2.5 flex-col items-start justify-center">
                      <span v-tippy="{
                        content: $t('app.selectUserMessageShare', {
                          default: 'Auto-included when AI answer is selected',
                        }),
                        placement: 'bottom-start',
                        offset: tooltipOffset,
                      }" class="inline-flex items-center justify-center py-1 sticky top-0">
                        <input 
                        :checked="shareSelectedMessagesIndex.includes(index)" 
                        type="checkbox" 
                        class="w-4 h-4 accent-themegreen disabled-checkbox" 
                        disabled />
                      </span>
                    </div>
                    <div class="flex flex-col items-end max-w-[86%] min-w-0">
                      <div
                        class="group/conversation-turn relative rounded-xl text-sm lg:text-base bg-gray-100 px-5 py-2.5 rounded-tr-md min-w-0">
                        <ChatMessage :message="message.content" />
                      </div>
                    </div>
                  </div>
                </template>

                <!-- 助手消息 -->
                <template v-else>
                  <div class="flex flex-row w-full h-auto rounded-xl min-w-0">
                    <!-- 分享模式下，助手消息旁边的复选框 -->
                    <div v-if="globalParamentStore.isShareOn" class="px-4 flex-shrink-0 py-2.5 flex-col items-start justify-center">
                      <span v-tippy="{
                        content: $t('app.selectAssistantMessageShare', {
                          default: 'Auto-included when AI answer is selected',
                        }),
                        placement: 'bottom-start',
                        offset: tooltipOffset,
                      }" class="inline-flex items-center justify-center h-6 sticky top-0">
                        <input 
                        :checked="shareSelectedMessagesIndex.includes(index)"
                        @change="selectShareMessage(index,$event.target.checked)"
                         type="checkbox" 
                         class="w-4 h-4 accent-themegreen disabled-checkbox" />
                        
                      </span>
                    </div>

                    <!-- 正常消息 -->
                    <template v-if="!message.error_code||message.error_code === '0'">
                      <div class="w-full flex flex-col sm:flex-row items-start py-2.5 gap-2">
                        <div class="flex-shrink-0 -mt-1 -ml-1 sm:-ml-0 sticky -top-4 bg-white/95 w-full sm:w-auto">
                          <img src="/uugpt_favicon_128.webp" :alt="$t('app.appname', { default: 'UUGPT' })" class="w-8 h-8" />
                        </div>
                        <div class="w-full flex flex-col items-start text-sm lg:text-base min-w-0 max-w-full">
                          <ChatMessage :message="message.content" />
                          <!-- 消息工具栏 -->
                          <div v-if="!globalParamentStore.isShareOn" class="flex flex-row items-center mt-2 -ml-2">
                            <!-- 复制按钮 -->
                            <button
                              class="p-2 rounded-md hover:bg-gray-100 transition-all active:scale-95 cursor-pointer text-themegreen"
                              v-tippy="{
                                content: $t('app.copy', { default: 'Copy' }),
                                placement: 'top'
                              }" @click="copyMessage(message.content)">
                              <IconCopy size="16" />
                            </button>

                            <!-- 重试按钮 -->
                            <button
                              class="p-2 rounded-md hover:bg-gray-100 transition-all active:scale-95 cursor-pointer text-themegreen"
                              v-tippy="{
                                content: $t('app.retry', { default: 'Retry' }),
                                placement: 'top'
                              }" @click="retryMessage(index)">
                              <IconRetry size="16" />
                            </button>

                            <!-- 分享按钮 -->
                            <button
                              class="p-2 rounded-md hover:bg-gray-100 transition-all active:scale-95 cursor-pointer text-themegreen"
                              v-tippy="{
                                content: $t('app.share', { default: 'Share' }),
                                placement: 'top'
                              }" @click="shareMessage(message.content,index)">
                              <IconShare size="16" />
                            </button>

                            <!--切换模型按钮-->
                            <div class="relative">
                              <button :ref="(el) => setModelButtonRef(message.mid, el)"
                                class="p-2 flex items-center rounded-md hover:bg-gray-100 active:bg-gray-100 transition-all cursor-pointer"
                                :class="{ 'bg-gray-100': modelMenuStates[message.mid], }"
                                v-tippy="{ content: $t('settings.switchModel', { default: 'Switch Model', }), placement: 'top' }"
                                @click=" toggleModelMenu(message.mid)">
                                <span class="inline-flex items-center gap-1">
                                  <component :is="getMessageIcon(message.model)" size="16" className="text-themegreen" />
                                  <span class="text-xs text-gray-700 whitespace-nowrap">
                                    {{getMessageDisplayName(message.model)}}
                                  </span>
                                  <IconChevronDown size="12" />
                                </span>
                              </button>

                              <ModelsSeleter
                                :model="message.model"
                                :trigger-ref="modelButtonRefs.get(message.mid)"
                                :is-open="modelMenuStates[message.mid] || false"
                                @update:is-open="(val) => modelMenuStates[message.mid] = val"
                                @close="modelMenuStates[message.mid] = false"
                                @selectModel="selectModel(index, $event)"
                              />
                            </div>

                            <!-- 更多按钮 -->
                            <div class="relative">
                              <button :ref="(el) => setMoreButtonRef(message.mid, el)"
                                class="p-2 rounded-md hover:bg-gray-100 transition-all active:bg-gray-100 cursor-pointer text-themegreen"
                                :class="{ 'bg-gray-100': moreMenuStates[message.mid], }"
                                v-tippy="{ content: $t('app.more', { default: 'More' }), placement: 'top' }"
                                @click="toggleMoreMenu(message.mid)">
                                <IconMore size="16" />
                              </button>

                              <!-- 更多操作下拉菜单 -->
                              <DropdownMenu :is-open="moreMenuStates[message.mid] || false"
                                :trigger-ref="moreButtonRefs.get(message.mid)" :offset="[0, 8]"
                                @update:is-open="(val) => updateMoreMenuState(message.mid, val)"
                                @close="() => closeMoreMenu(message.mid)">
                                <div class="py-2 min-w-[180px]">
                                  <div class="px-4 pb-2 text-xs text-gray-500 leading-4">
                                    {{ $t('app.deletePairHint', { default: '删除会同时移除这一组提问和回答' }) }}
                                  </div>
                                  <div
                                    class="px-4 py-2 hover:bg-gray-100 cursor-pointer text-sm text-gray-700 flex items-center gap-2"
                                    @click="deleteMessage(message.mid)">
                                    <IconDelete size="16" />
                                    {{
                                      $t("app.delete", { default: "Delete" })
                                    }}
                                  </div>
                                  <div
                                    class="px-4 py-2 hover:bg-gray-100 cursor-pointer text-sm text-gray-700 flex items-center gap-2"
                                    @click="deleteMessage(message.mid,true)">
                                    <IconDeleteAll size="16" />
                                    {{
                                      $t("app.deleteToTheEnd", {
                                        default: "deleteToTheEnd",
                                      })
                                    }}
                                  </div>
                                </div>
                              </DropdownMenu>
                            </div>
                          </div>
                        </div>
                      </div>
                    </template>

                    <!-- 错误消息 -->
                    <template v-else-if="message.error_code !== '0'">
                      <ChatErrorMessage 
                        :error-type="message.error_code" 
                        :model="getMessageDisplayName(message.ai, message.model)"
                        :model-type="getMessageModelType(message.ai, message.model)"
                        :message-index="index"
                        :on-retry="retryMessage"
                      />
                    </template>
                  </div>
                </template>
              </div>
              <!-- 流式传输消息 -->
              <div v-if="chatStore.current_receiving_message !== null" class="flex flex-row w-full h-auto rounded-xl min-w-0">
                <!-- 正常消息 -->
                <div class="w-full flex flex-col sm:flex-row items-start py-2.5 gap-2">
                  <div class="flex-shrink-0 -mt-1 -ml-1 sm:-ml-0 sticky -top-4 bg-white/95 w-full sm:w-auto">
                    <img src="/uugpt_favicon_128.webp" alt="UUGPT" class="w-8 h-8" />
                  </div>
                  <div class="w-full flex flex-col items-start text-sm lg:text-base w-full min-w-0">
                    <!-- 流式传输加载动画 -->
                    <template v-if="chatStore.current_receiving_message === null">
                      <TypingCursor />
                    </template> 
                    <ChatMessage :message="chatStore.current_receiving_message" :isStreaming="chatStore.current_receiving_message !== null" />
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- 聊天输入框 -->
          <!-- 增加 padding-bottom: env(safe-area-inset-bottom) 以适配 iOS 底部横条 -->
          <div 
            class="h-auto w-full flex-shrink-0 mb-2 max-w-3xl mx-auto px-3"
            style="padding-bottom: calc(0.5rem + env(safe-area-inset-bottom));"
          >
            <div
              class="w-[calc(100%-0.25rem)] px-3 py-1 flex justify-center items-center bg-gray-100 transition-all rounded-2xl h-auto"
              :class="isInputFocused
                ? 'border-2 border-themegreen bg-white'
                : 'border-2 border-transparent'
                ">
              <div class="w-full flex flex-row justify-between items-end min-w-0">
                <!-- 输入框 高度设置为1.3rem+ lines*1.2rem 最大高度不超过40vh和15.7rem（12行）的最小值，最小高度2.5rem， lines为实际输入的文字的行数，最大为12，大于12时，设置为12，触屏使用时包含手机和pad，行数最大不超过4行-->
                <textarea 
                  ref="textareaRef"
                  :style="{ 
                    height: globalParamentStore.isShareOn ? '2.5rem' : textareaHeight, 
                    minHeight: '2.5rem',
                    maxHeight: globalParamentStore.isTouchDevice ? '30dvh' : '40vh'
                  }"
                  class="bg-transparent py-[0.65rem] flex-1 min-w-0 max-w-full border-0 resize-none focus:outline-none overflow-y-auto overflow-x-hidden leading-[1.2rem] text-base"
                  :placeholder="$t('app.textareaPlaceholder', { default: 'Type your message...', })" rows="1"
                  v-model="input" 
                  @input="handleInput" 
                  @keydown="textAreaKeysListener" 
                  @focus="handleInputFocus"
                  @blur="handleInputBlur" 
                  @scroll="updateScrollState">
                </textarea>
                <button @click="globalParamentStore.isStreaming ?stopStreaming(chatStore.current_chat_id):send()" 
                v-tippy="{ content: $t('app.submit', { default: 'Send' }), placement: 'top', }"
                  :disabled="!globalParamentStore.isStreaming && !input.trim().length"
                  class="group flex-shrink-0 cursor-pointer disabled:cursor-not-allowed active:scale-95 transition-all w-10 h-10 rounded-full flex items-center justify-center">
                  <span
                    class="w-8 h-8 flex items-center justify-center text-themegreen group-hover:text-white group-hover:bg-themegreen group-disabled:bg-transparent group-disabled:text-themegreen/60 rounded-full"
                    :class="{ 'border border-themegreen': globalParamentStore.isStreaming }">
                    <IconStop v-if="globalParamentStore.isStreaming" />
                    <IconSend v-else size="20"  />
                  </span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
      <!-- 分享模式底部 -->
      <div
        v-if="globalParamentStore.isShareOn"
        class="absolute bottom-0 left-0 w-full h-[3.75rem] bg-white z-100 border-t border-themegreyborder"
      >
        <div
          class="flex max-w-3xl mx-auto h-full items-center justify-between px-4"
        >
          <!-- 全选复选框 -->
          <div 
            class="flex flex-row items-center gap-5 px-3 py-2 rounded-lg hover:bg-gray-100 cursor-pointer"
            @click="toggleSelectAll"
          >
            <input 
              type="checkbox"
              class="w-4 h-4 accent-themegreen" 
              :checked="isSelectAllChecked"
              
            />
            <label class="text-sm font-bold">{{
              $t("app.selectAll", { default: "Select All" })
            }}</label>
          </div>

          <!-- 分享按钮组 -->
          <div class="flex flex-row items-center gap-2">
            <button
            @click="emit('shareLink',shareSelectedMessagesIndex)"
             class="py-2 px-3 rounded-full cursor-pointer text-sm text-themegreen flex flex-row items-center gap-2 hover:bg-themegreen hover:text-white transition-all duration-300 border border-themegreyborder active:scale-95">
              <IconShareLink size="20" class="" />
              <span class="hidden sm:block text-sm">{{ $t("app.shareLink", { default: "Share Link" }) }}</span>
            </button>
            <button 
            @click="emit('shareImage',shareSelectedMessagesIndex)"
            class="py-2 px-3 rounded-full cursor-pointer text-sm text-themegreen flex flex-row items-center gap-2 hover:bg-themegreen hover:text-white transition-all duration-300 border border-themegreyborder active:scale-95">
              <IconShareImage size="20" class="" />
              <span class="text-sm hidden sm:block">{{ $t("app.shareImage", { default: "Share Image" }) }}</span>
            </button>
          </div>
        </div>
      </div>
    </template>

    <!-- 新聊天 -->
    <template v-else>
      <div class="flex flex-col flex-1 h-[calc(100%-3rem)] bg-white overflow-y-auto">
        <div class="flex flex-col w-full max-w-3xl mx-auto items-center px-4 pb-10 gap-6"
          style="padding-top: clamp(1rem, 15vh, 6rem);">
          <!-- 新聊天标题 -->
          <h1 class="font-semibold" style="font-size: clamp(1rem, 8vw, 1.5rem)">
            {{ $t("app.startNewChat", { default: "Ask AI anything" }) }}
          </h1>

          <!-- 新聊天输入框 -->
          <div
            class="md:w-[calc(100%-2rem)] w-full flex flex-col justify-center items-center bg-gray-100 transition-all border-2 rounded-xl"
            :class="isNewInputFocused ? 'border-themegreen' : 'border-transparent'
              ">
            <div class="w-full relative overflow-hidden min-w-0">
              <textarea 
                ref="newchatTextareaRef"
                :style="{ 
                  minHeight: '2.5rem',
                  maxHeight: globalParamentStore.isTouchDevice ? '30dvh' : '40vh'
                }"
                class="input-box bg-transparent w-[calc(100%-0.5rem)] py-3 pl-3 pr-1 flex-1 min-w-0 max-w-full border-0 resize-none border-none focus:outline-none text-base overflow-y-auto overflow-x-hidden leading-[1.2rem]"
                :placeholder="$t('app.textareaPlaceholder', {default: 'Type your message...',})" 
                rows="4" 
                v-model="newchatInput" 
                @input="handleInput" 
                @keydown="textAreaKeysListener($event,true)"
                @focus="handleNewInputFocus" 
                @blur="handleNewInputBlur"
                @scroll="updateScrollState">
              </textarea>
              <div
                class="absolute inset-x-3 top-0 h-4 bg-gradient-to-b from-gray-100 to-transparent pointer-events-none opacity-0 transition-opacity duration-200"
                :class="{ 'opacity-100': atTop }">
              </div>
              <div
                class="absolute inset-x-3 bottom-0 h-4 bg-gradient-to-t from-gray-100 to-transparent pointer-events-none opacity-0 transition-opacity duration-200"
                :class="{ 'opacity-100': atBottom }">
              </div>
            </div>
            <div class="w-full flex justify-end px-3 pb-2">
              <button 
              @click="send_NewChat"
              v-tippy="{content: $t('app.submit', { default: 'Send' }),placement: 'top',}"
                :disabled="!newchatInput.trim().length"
                class="group flex-shrink-0 cursor-pointer disabled:cursor-not-allowed active:scale-95 transition-all w-10 h-10 rounded-full flex items-center justify-center">
                <span
                  class="w-8 h-8 flex items-center justify-center text-themegreen group-hover:text-white group-hover:bg-themegreen group-disabled:bg-transparent group-disabled:text-themegreen/60 rounded-full">
                  <IconSend size="20" />
                </span>
              </button>
            </div>
          </div>

          <!-- 新聊天提示 -->
          <template v-if="prompts && prompts.length > 0">
            <div class="w-full flex flex-wrap justify-center gap-2">
              <button v-for="(prompt, index) in prompts" :key="index" @click="() => {newchatInput = prompt;send_NewChat()}"
                class="text-left p-2 rounded-md bg-white hover:bg-gray-50 border transition-colors truncate cursor-pointer active:scale-95 transition-all text-sm"
                style="min-width: 14rem">
                {{ prompt }}
              </button>
            </div>
          </template>
        </div>
      </div>
    </template>
  </template>
  <!-- 消息列表加载中 -->
  <template v-else>
    <div class="flex flex-col flex-1 h-[calc(100%-3rem)]">
      <MessageListSkeleton />
    </div>
  </template>
</template>

<script setup>
import { ref, watch, computed, defineProps, defineEmits, onMounted, nextTick } from "vue";
import { useI18n } from "vue-i18n";
import ModelsSeleter from "@/components/chat/ModelsSeleter.vue";
import { MessageListSkeleton } from "@/components/loading";
import {
  IconSend,
  IconStop,
  IconSlash,
  IconToTheBottom,
  IconCopy,
  IconCheck,
  IconDelete,
  IconDeleteAll,
  IconPDF,
  IconQR,
  IconShare,
  IconShareImage,
  IconShareLink,
  IconCrossCircleSolid,
  IconInfo,
  IconMore,
  IconRetry,
  IconChevronDown,
  IconBaichuan,
  IconClaude,
  IconCohere,
  IconDeepseek,
  IconGemini,
  IconGpt,
  IconGrok,
  IconLlama,
  IconMistral,
  IconMoonshot,
  IconPi,
  IconQwen,
  IconZhipu,
  IconDoubao,
  IconYuanbao,
  IconFavicon,
  IconErnie,
} from "@/components/icons";
import { useTippy } from "vue-tippy";
import { remToPx } from "@/utils/utils"; // 将 rem 转换为 px 的工具函数
import ChatMessage from "@/components/chat/ChatMessage.vue";
import TypingCursor from "@/components/chat/TypingCursor.vue";
import ChatErrorMessage from "@/components/chat/ChatErrorMessage.vue";
import DropdownMenu from "@/components/common/DropdownMenu.vue";
import { useChatStore } from "@/stores/chatStores";
import { useGlobalParamentStore } from "@/stores/globalParamentStores";
import { useUserStore,useUserSettingsStore } from "@/stores/userStores";
import { sendMessage,stopStreaming } from "@/manages/sendMessageManager";
import { toast } from "@/manages/toast";
import { deleteMessageData } from "@/manages/chatManager";
import { userRegister } from "@/manages/userManager";
// 图标组件映射
const iconComponentMap = {
  IconBaichuan,
  IconClaude,
  IconCohere,
  IconDeepseek,
  IconGemini,
  IconGpt,
  IconGrok,
  IconLlama,
  IconMistral,
  IconMoonshot,
  IconPi,
  IconQwen,
  IconZhipu,
  IconDoubao,
  IconYuanbao,
  IconFavicon,
  IconErnie,
  IconFavicon,
};
const emit = defineEmits(["shareLink","shareImage"]);
const { t, locale } = useI18n();
const chatStore = useChatStore();
const globalParamentStore = useGlobalParamentStore();
const userStore = useUserStore();
const userSettingsStore = useUserSettingsStore();

// Tippy offset 配置（使用 rem 单位，会自动转换为 px）
const tooltipOffset = computed(() => [0, remToPx(0.5)]); // 0.5rem

// 模型菜单状态管理
const modelMenuStates = ref({});
const moreMenuStates = ref({});
const modelButtonRefs = new Map();
const moreButtonRefs = new Map();
const messageListRef = ref();

//分享消息选中index
const shareSelectedMessagesIndex = ref([]);
const isSelectAllChecked = ref(false);

// 输入处理
const input = ref("");
const newchatInput = ref("");
const isNewInputFocused = ref(false);
const isInputFocused = ref(false);

const textareaRef = ref(null);
const newchatTextareaRef = ref(null);
const atTop = ref(true);
const atBottom = ref(true);
const inputLines = ref(1); // 当前输入的行数
// 用于存储实时计算的输入框高度（像素值）
const textareaHeightPx = ref(null);
// 新聊天提示词处理
const prompts = computed(() => {
  const { tm } = useI18n();
  const prop = tm("promptRefer");
  return prop
    .slice()
    .sort(() => Math.random() - 0.5)
    .slice(0, 6);
});

// 计算最大行数限制（使用 store 中的触屏检测）
const maxLines = computed(() => {
  return globalParamentStore.isTouchDevice ? 4 : 12;
});

// 计算输入框高度（使用触屏检测）
const textareaHeight = computed(() => {
  // 优先使用实时计算的像素高度（用于自动增高）
  if (textareaHeightPx.value) {
    return textareaHeightPx.value;
  }
  
  // Fallback: 初始渲染时的估算
  const lines = Math.min(inputLines.value, maxLines.value);
  const baseHeight = 1.3; // rem
  const lineHeight = 1.2; // rem
  const calculatedHeight = baseHeight + lines * lineHeight;
  const minHeight = 2.5; // rem
  
  // 计算实际高度，确保不小于最小高度
  const height = Math.max(minHeight, calculatedHeight);
  
  // 使用触屏检测：触屏设备使用 dvh，桌面端使用 vh
  if (globalParamentStore.isTouchDevice) {
    return `min(40dvh, 15.7rem, ${height}rem)`;
  }
  return `min(40vh, 15.7rem, ${height}rem)`;
});
// 监听消息列表变化，自动滚动
watch(() => chatStore.current_message_list,
  async () => {
    if (isNearBottom()) {
      scrollToBottom();
    }
  },
);
// 监听流式消息内容更新
watch(() => chatStore.current_receiving_message,
  () => {
    if (isNearBottom()) {
      scrollToBottom();
    }
  }
);
// 监听输入框聚焦，自动滚动到底部（触屏设备）
watch(() => isInputFocused.value, (focused) => {
  if (focused && globalParamentStore.isTouchDevice) {
    // 延迟执行，等待虚拟键盘弹出
    setTimeout(() => {
      scrollToBottom();
    }, 300);
  }
});
// 监听 messageListRef.value，只在元素首次可用时滚动到底部
watch(() => messageListRef.value,
  (newVal, oldVal) => {
    // 只在元素从 null/undefined 变为有值时执行一次
    if (newVal && !oldVal) {
      nextTick(() => {
        scrollToBottom();
      });
    }
  },
  { immediate: true }
);
// 监听input变化，确保清空时行数重置
watch(() => input.value, (newValue) => {
  if (!newValue || newValue.trim() === '') {
    inputLines.value = 1;
    // 清空时重置高度
    textareaHeightPx.value = null;
    if (textareaRef.value) {
      textareaRef.value.style.height = 'auto';
    }
  }
});

// 监听新聊天输入框变化，确保清空时重置高度
watch(() => newchatInput.value, (newValue) => {
  if (!newValue || newValue.trim() === '') {
    if (newchatTextareaRef.value) {
      newchatTextareaRef.value.style.height = 'auto';
    }
  }
});


function isNearBottom() {
  if (!messageListRef.value) return false;
  const el = messageListRef.value;
  const scrollTop = el.scrollTop || 0;
  const scrollHeight = el.scrollHeight || 0;
  const clientHeight = el.clientHeight || 0;
  const distanceFromBottom = scrollHeight - scrollTop - clientHeight;
  return distanceFromBottom < 100;
}

function scrollToBottom() {
  if (!messageListRef.value) return;
  nextTick(() => {
    const el = messageListRef.value;
    if(el) el.scrollTop = el.scrollHeight;
  });
}

function send_NewChat(){
  if (!newchatInput.value || !newchatInput.value.trim()) {
    return;
  }
  sendMsg(newchatInput.value);
  newchatInput.value = '';
  isNewInputFocused.value = false;
  // 强制重置高度
  nextTick(() => {
    if (newchatTextareaRef.value) {
      newchatTextareaRef.value.style.height = 'auto';
    }
  });
}

function send(){
  if (!input.value || !input.value.trim()) {
    return;
  }
  sendMsg(input.value);
  input.value = '';
  isInputFocused.value = false;
  // 强制重置高度
  nextTick(() => {
    if (textareaRef.value) {
      textareaRef.value.style.height = 'auto';
      textareaHeightPx.value = null;
    }
  });
}

async function sendMsg(msg){
  if(globalParamentStore.isStreaming) return;
  // 非空验证
  if (!msg || !msg.trim()) {
    return;
  }
  if(!globalParamentStore.isLogin && !globalParamentStore.isGuest){
    await userRegister();
  }
  let cid = chatStore.current_chat_id;
  let model = chatStore.current_chat_model;
  if(globalParamentStore.isNewchat && chatStore.current_chat_id.length > 0){
    sendMessage(cid, msg, model,0,true,chatStore.current_message_list);
  }else{
    let pid = chatStore.current_message_list[chatStore.current_message_list.length-1].mid;
    sendMessage(cid, msg, model,pid);
  }
  
  // 触屏设备发送后收起虚拟键盘
  if (globalParamentStore.isTouchDevice) {
    nextTick(() => {
      // 判断是新聊天输入框还是普通输入框
      if (globalParamentStore.isNewchat && newchatTextareaRef.value) {
        newchatTextareaRef.value.blur();
      } else if (textareaRef.value) {
        textareaRef.value.blur();
      }
    });
  }
}

function retryMessage(index) {
  let cid = chatStore.current_chat_id;
  let model = chatStore.current_message_list[index].model;
  let content = chatStore.current_message_list[index-1].content;
  let pid = chatStore.current_message_list[index].pid;
  sendMessage(cid,content,model,pid);
  scrollToBottom();
}

// 获取消息的模型类型
const getMessageModelType = (model) => {
  if (!model) return "unknown";
  const modelType = chatStore.aiModelList.find(m => m.model === model)?.type;
  const localizedType = {
    cheap: () => t("app.modelCheap", { default: "Cheap Model" }),
    normal: () => t("app.modelNormal", { default: "Normal Model" }),
    expensive: () => t("app.modelExpensive", { default: "Expensive Model" }),
  }[modelType]?.();

  return localizedType || modelType || "unknown";
};


// 选择模型
const selectModel = (index,model) => {
  if(index < 1 || chatStore.current_message_list[index-1].role !=='user') {
    toast.error(t('ERR.UNKNOWN', { default: 'Unknown error, please try again later' }));
    return;
  }
  let cid = chatStore.current_chat_id;
  let content = chatStore.current_message_list[index-1].content;
  let pid = chatStore.current_message_list[index].pid;
  sendMessage(cid, content, model,pid);
  modelMenuStates.value[chatStore.current_message_list[index].mid] = false;
  scrollToBottom();
};

// 切换更多菜单
const toggleMoreMenu = (messageId) => {
  const currentState = moreMenuStates.value[messageId] || false;
  // 关闭其他所有菜单
  Object.keys(moreMenuStates.value).forEach((id) => {
    if (id !== String(messageId)) {
      moreMenuStates.value[id] = false;
    }
  });
  Object.keys(modelMenuStates.value).forEach((id) => {
    modelMenuStates.value[id] = false;
  });
  moreMenuStates.value[messageId] = !currentState;
};

// 更新更多菜单状态
const updateMoreMenuState = (messageId, isOpen) => {
  if (moreMenuStates.value && messageId !== undefined && messageId !== null) {
    moreMenuStates.value[messageId] = isOpen;
  }
};

// 关闭更多菜单
const closeMoreMenu = (messageId) => {
  updateMoreMenuState(messageId, false);
};

// 删除消息,并且关闭更多菜单
const deleteMessage = (messageId,toEnd=false) => {
  deleteMessageData(chatStore.current_chat_id, messageId, toEnd);
  moreMenuStates.value[messageId] = false;
};


// 更新滚动状态
function updateScrollState() {
  if (!newchatTextareaRef.value) return;
  const el = newchatTextareaRef.value;
  const threshold = 10;
  const scrollTop = el.scrollTop || 0;
  const scrollHeight = el.scrollHeight || 0;
  const clientHeight = el.clientHeight || 0;
  atTop.value = scrollTop > threshold;
  atBottom.value = scrollHeight-scrollTop-clientHeight > threshold;
}

// 处理输入框聚焦
function handleInputFocus() {
  isInputFocused.value = true;
  if (globalParamentStore.isTouchDevice) {
    // 延迟滚动，等待虚拟键盘弹出
    setTimeout(() => {
      scrollToBottom();
      // 使用 nearest 减少页面跳动，确保输入框在可视区域内
      if (textareaRef.value) {
        textareaRef.value.scrollIntoView({ 
          behavior: 'smooth', 
          block: 'nearest',
          inline: 'nearest'
        });
      }
    }, 400);
  }
}

// 处理输入框失焦
function handleInputBlur() {
  isInputFocused.value = false;
}

// 处理新聊天输入框聚焦
function handleNewInputFocus() {
  isNewInputFocused.value = true;
  if (globalParamentStore.isTouchDevice) {
    // 延迟滚动，等待虚拟键盘弹出
    setTimeout(() => {
      // 使用 nearest 减少页面跳动，确保输入框在可视区域内
      if (newchatTextareaRef.value) {
        newchatTextareaRef.value.scrollIntoView({ 
          behavior: 'smooth', 
          block: 'nearest',
          inline: 'nearest'
        });
      }
    }, 400);
  }
}

// 处理新聊天输入框失焦
function handleNewInputBlur() {
  isNewInputFocused.value = false;
}

// ========== 核心修改：高度自适应逻辑 ==========

/**
 * 自动调整 Textarea 高度
 * 先设为 auto 以便能缩小，再设为 scrollHeight 撑开，但不超过最大高度
 */
function handleAutoResize(event) {
  const target = event.target;
  if (!target) return;
  
  // 1. 先重置高度为 auto，以便正确计算减少内容时的高度
  target.style.height = 'auto';
  
  // 2. 获取 scrollHeight（包含所有内容，包括自动折行）
  const scrollHeight = target.scrollHeight;
  
  // 3. 获取计算后的最大高度限制（从CSS的maxHeight获取）
  const computedStyle = window.getComputedStyle(target);
  const maxHeightStr = computedStyle.maxHeight;
  let maxHeightPx = Infinity;
  
  if (maxHeightStr && maxHeightStr !== 'none') {
    // 解析 maxHeight 值（可能是 px、rem、vh、dvh 等）
    if (maxHeightStr.endsWith('px')) {
      maxHeightPx = parseFloat(maxHeightStr);
    } else if (maxHeightStr.endsWith('rem')) {
      maxHeightPx = parseFloat(maxHeightStr) * 16; // 假设 1rem = 16px
    } else if (maxHeightStr.endsWith('vh')) {
      maxHeightPx = (parseFloat(maxHeightStr) / 100) * window.innerHeight;
    } else if (maxHeightStr.endsWith('dvh')) {
      // dvh 使用 visualViewport 或 window.innerHeight
      const viewportHeight = window.visualViewport?.height || window.innerHeight;
      maxHeightPx = (parseFloat(maxHeightStr) / 100) * viewportHeight;
    }
  }
  
  // 4. 设置高度，但不超过最大高度
  const newHeight = Math.min(scrollHeight, maxHeightPx);
  target.style.height = `${newHeight}px`;
  
  // 5. 更新对应的响应式状态（仅主聊天输入框）
  if (target === textareaRef.value) {
    textareaHeightPx.value = `${newHeight}px`;
  }
  
  // 6. 更新滚动遮罩状态（仅新聊天输入框）
  if (target === newchatTextareaRef.value) {
    setTimeout(updateScrollState, 0);
  }
}

// 输入处理（统一使用 handleAutoResize）
function handleInput(event) {
  handleAutoResize(event);
  
  // 保留原有的行数计算用于其他用途
  const target = event.target;
  if (target) {
    const value = target.value || '';
    const lines = value === '' ? 1 : value.split('\n').length;
    if (target === textareaRef.value) {
      inputLines.value = Math.min(Math.max(1, lines), maxLines.value);
    }
  }
}

// 输入框按键处理
function textAreaKeysListener(event,isNewChat=false) {
  if(event.isComposing)return;
  if(globalParamentStore.isMobile)return;
  // 获取用户设置的发送键和换行键，如果没有值则使用默认值
  const sendKey = userSettingsStore.sendKey || 'Enter';
  const lineBreakKey = userSettingsStore.lineBreakKey || 'Shift+Enter';
  // 判断当前按下的键组合
  const isEnter = event.key === 'Enter';
  const isShiftEnter = isEnter && event.shiftKey && !event.ctrlKey;
  const isCtrlEnter = isEnter && event.ctrlKey && !event.shiftKey;
  const isPlainEnter = isEnter && !event.shiftKey && !event.ctrlKey;
  // 判断是否是发送键
  const isSendKey = 
    (sendKey === 'Enter' && isPlainEnter) ||
    (sendKey === 'Shift+Enter' && isShiftEnter) ||
    (sendKey === 'Ctrl+Enter' && isCtrlEnter);
  
  // 判断是否是换行键
  const isLineBreakKey = 
    (lineBreakKey === 'Enter' && isPlainEnter) ||
    (lineBreakKey === 'Shift+Enter' && isShiftEnter) ||
    (lineBreakKey === 'Ctrl+Enter' && isCtrlEnter);
  
  // 如果是发送键，阻止默认行为并发送消息
  if (isSendKey) {
    event.preventDefault();
    isNewChat ?send_NewChat():send();
    return;
  }
  if(isLineBreakKey) {
    event.preventDefault();
      //进行手动换行
    const textarea = event.target;
    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    textarea.value =
    textarea.value.substring(0, start) +"\n" +textarea.value.substring(end);
    textarea.selectionStart = textarea.selectionEnd = start + 1;
    textarea.dispatchEvent(new Event("input"));
    return;
  }
  // 如果是换行键，允许默认行为（换行）
  // textarea 默认行为就是换行，所以不需要额外处理
}

// 获取消息的AI模型图标组件
function getMessageIcon(model) {
  const modelToUse = model || chatStore.default_chat_model;
  if (!modelToUse) return IconFavicon;
  const modelInfo = chatStore.aiModelList.find(m => m.model === modelToUse);
  if (modelInfo) {
    return iconComponentMap[modelInfo.iconName] || IconFavicon;
  }
  else{
    return IconSlash;
  }
}

// 获取消息的显示名称（aiName + modelName）
function getMessageDisplayName(model) {
  const modelToUse = model || chatStore.default_chat_model;
  if (!modelToUse) return "Unknown";
  const modelInfo = chatStore.aiModelList.find(m => m.model === modelToUse);
  if (modelInfo) {
    return `${modelInfo.modelName}`;
  }
  else{
    return modelToUse;
  }
}


async function copyMessage(message) {
  await navigator.clipboard.writeText(message);
  toast.success(t("code.copied", { default: "Copied" }));
}



function shareMessage(message,index) {
  //清空shareSelectedMessagesIndex
  shareSelectedMessagesIndex.value = [];
  globalParamentStore.isShareOn = true;
  selectShareMessage(index,true);
}

function selectShareMessage(index, isChecked) {
  const pair = [index - 1, index].filter((i) => i >= 0);
  if (isChecked) {
    pair.forEach((i) => {
      if (!shareSelectedMessagesIndex.value.includes(i)) {
        shareSelectedMessagesIndex.value.push(i);
      }
    });
  } else {
    shareSelectedMessagesIndex.value = shareSelectedMessagesIndex.value.filter(
      (i) => !pair.includes(i)
    );
  }
  if(shareSelectedMessagesIndex.value.length === chatStore.current_message_list.length){
    isSelectAllChecked.value = true;
  }else{
    isSelectAllChecked.value = false;
  }
}

function toggleSelectAll() {
  isSelectAllChecked.value = !isSelectAllChecked.value;
  if(isSelectAllChecked.value){
    shareSelectedMessagesIndex.value = [...Array(chatStore.current_message_list.length).keys()];
  }else{
    shareSelectedMessagesIndex.value = [];
  }
}




const setMoreButtonRef = (messageId, el) => {
  if (el) {
    moreButtonRefs.set(messageId, el);
  } else {
    moreButtonRefs.delete(messageId);
  }
};
// 设置按钮ref
const setModelButtonRef = (messageId, el) => {
  if (el) {
    modelButtonRefs.set(messageId, el);
  } else {
    modelButtonRefs.delete(messageId);
  }
};

// 切换模型菜单
const toggleModelMenu = (messageId) => {
  const currentState = modelMenuStates.value[messageId] || false;
  // 关闭其他所有菜单
  Object.keys(modelMenuStates.value).forEach((id) => {
    if (id !== String(messageId)) {
      modelMenuStates.value[id] = false;
    }
  });
  Object.keys(moreMenuStates.value).forEach((id) => {
    moreMenuStates.value[id] = false;
  });
  modelMenuStates.value[messageId] = !currentState;
};

</script>