<template>
  <div v-if="isLoading" class="flex h-full w-full">
    <AIMessageSkeleton class="h-full w-full" />
  </div>
  <div v-else class="flex flex-col w-full bg-white" :class="globalParamentStore.isTouchDevice ? 'touch-height' : 'h-screen'">
    <!-- 聊天列表 -->
    <div ref="messageListRef" class="flex-1 w-full overflow-y-auto pb-4 scroll-fade" v-scroll-fade>
      <div class="flex flex-col px-2 py-1 h-auto">
        <div v-for="(message, index) in framedStore.messages" :key="message.index">
          <!-- 用户消息 -->
          <template v-if="message.role === 'user' && index!==0">
            <div class="flex flex-row-reverse items-end mb-2">
              <div
                class="group/conversation-turn relative rounded-xl text-sm lg:text-base bg-gray-100 px-5 py-2.5 rounded-tr-md max-w-[86%]"
              >
                <ChatMessage :message="message.content" />
              </div>
            </div>
          </template>
          <!-- 助手消息 -->
          <template v-if="message.role === 'assistant'">
            <div class="w-full flex flex-col mb-2">
              <!-- 助手头像 -->
              <button @click="goToChat" class="cursor-pointer rounded-full w-8 h-8 flex items-center gap-1">
                <img src="/uugpt_favicon_128.webp" alt="uuGPT" class="w-8 h-8 -ml-1" />
                <span class="text-sm">{{ $t('app.assistantname', { default: 'uuGPT' }) }}</span>
              </button>
              <!-- 助手消息内容 -->
              <div class="w-full group/conversation-turn relative rounded-xl text-sm lg:text-base rounded-tl-md px-0.5">
                <ChatMessage :message="message.content" />
                <TypingCursor v-if="!message.isDone" />
              </div>
              <!-- uugpt广告 -->
              <a v-if="message.isDone && index === framedStore.messages.length - 1"
                class="text-sm text-gray-500  cursor-pointer group mt-2"
                @click="goToChat"
              >
                <span class="inline-flex gap-1 flex-col md:flex-row items-start md:items-center py-2 px-3 rounded-lg bg-gray-50 group-hover:bg-gray-100 transition-all duration-300">
                    {{ $t('app.gotouugpt', {default: '✨ Need to permanently save chat history or access more advanced AI models?',})}}
                  <span class="text-themegreen font-bold flex gap-1 items-center">
                    <span>{{ $t('app.gotouugptlink', { default: 'Click to visit uuGPT' }) }}</span>
                    <IconArrowRight size="16" class="group-hover:translate-x-0.5 transition-all duration-300 flex-shrink-0" />
                  </span>
                </span>
              </a>
              <!-- 助手消息工具栏 -->
              <div class="flex flex-row items-center mt-2 -ml-2">
                <!-- 复制按钮 -->
                <button
                  class="p-2 rounded-md hover:bg-gray-100 transition-all active:scale-95 cursor-pointer text-themegreen"
                  v-tippy="{ content: $t('app.copy', { default: 'Copy' }), placement: 'top' }"
                  @click="copyMessage(message.content)"
                >
                  <IconCopy size="16" />
                </button>
                <!-- 重试按钮 -->
                <button
                  class="p-2 rounded-md hover:bg-gray-100 transition-all active:scale-95 cursor-pointer text-themegreen"
                  v-tippy="{ content: $t('app.retry', { default: 'Retry' }), placement: 'top' }"
                  @click="retryMessage(index)"
                >
                  <IconRetry size="16" />
                </button>
                <!-- 删除按钮 -->
                <button
                  class="p-1.5 rounded-md hover:bg-gray-100 transition-all active:scale-95 cursor-pointer text-themegreen"
                  v-tippy="{ content: $t('app.delete', { default: 'Delete' }), placement: 'top' }"
                  @click="deleteMessage(index)"
                >
                  <IconDelete size="20" />
                </button>
              </div>
            </div>
          </template>
        </div>
      </div>
    </div>
    <!-- 底部输入框和工具栏 -->
    <div class="flex-shrink-0 flex flex-col justify-end w-full h-auto">
      <!-- 工具栏 -->
      <div class="w-full py-1.5 px-2 flex flex-row gap-2">
        <!-- 清空聊天按钮 -->
        <button
          @click="clear"
          class="cursor-pointer rounded-lg py-1 pl-1 pr-2 hover:bg-gray-100 active:scale-95 transition-all focused:bg-gray-200 text-themegreen flex flex-row justify-center items-center gap-1 border border-gray-300"
        >
          <IconDeleteAll size="20" />
          <span class="text-sm">{{ $t('topbar.clearConversation', { default: 'Clear Chat' }) }}</span>
        </button>
        <!-- 反馈按钮 -->
        <button
          @click="feedbackClick"
          class="cursor-pointer rounded-lg py-1 pl-1 pr-2 hover:bg-gray-100 active:scale-95 transition-all focused:bg-gray-200 text-themegreen flex flex-row justify-center items-center gap-1 border border-gray-300"
        >
          <span class="w-5 h-5 flex items-center justify-center p-0.5">
            <IconInfo />
          </span>
          <span class="text-sm">{{ $t('app.feedback', { default: 'Feedback' }) }}</span>
        </button>
        <!-- 设置按钮 -->
        <button
          @click="isSettingsOn = true"
          class="cursor-pointer rounded-lg py-1 pl-1 pr-2 hover:bg-gray-100 active:scale-95 transition-all focused:bg-gray-200 text-themegreen flex flex-row justify-center items-center gap-1 border border-gray-300"
        >
          <span class="w-5 h-5 flex items-center justify-center p-0.5">
            <IconSettings />
          </span>
          <span class="text-sm">{{ $t('settings.title', { default: 'Settings' }) }}</span>
        </button>
      </div>
      <!-- 聊天输入框 -->
      <div class="h-auto w-full flex-shrink-0 mx-auto">
        <div
          class="w-[calc(100%-0.125rem)] mx-auto px-3 py-1 flex justify-center items-center bg-gray-100 transition-all rounded-2xl h-auto"
          :class="isInputFocused ? 'border-2 border-themegreen bg-white' : 'border-2 border-transparent'"
        >
          <div class="w-full flex flex-row justify-between items-end min-w-0">
            <!-- 输入框 高度设置为1.3rem+ lines*1.2rem 最大高度不超过40vh和15.7rem（12行）的最小值，最小高度2.5rem， lines为实际输入的文字的行数，最大为12，大于12时，设置为12，触屏使用时包含手机和pad，行数最大不超过4行-->
            <textarea
              ref="textareaRef"
              class="bg-transparent min-h-[2.5rem] py-[0.65rem] flex-1 min-w-0 max-w-full border-0 resize-none focus:outline-none overflow-y-auto overflow-x-hidden leading-[1.2rem] text-[0.875rem]"
              :style="{ 
                height: textareaHeight, 
                minHeight: '2.5rem',
                maxHeight: globalParamentStore.isTouchDevice ? '30dvh' : '40vh'
              }"
              :placeholder="
                $t('app.textareaPlaceholder', {
                  default: 'Type your message...',
                })
              "
              rows="1"
              v-model="input"
              @input="handleInput"
              @keydown="textAreaKeysListener"
              @focus="isInputFocused = true"
              @blur="isInputFocused = false"
            ></textarea
            ><button
              @click="framedStore.isStreaming ? closeCurrentStream() : send()"
              v-tippy="{
                content: $t('app.submit', { default: 'Send' }),
                placement: 'top',
              }"
              :disabled="!framedStore.isStreaming && !input.trim().length"
              class="group flex-shrink-0 cursor-pointer disabled:cursor-not-allowed active:scale-95 transition-all w-10 h-10 rounded-full flex items-center justify-center"
            >
              <span
                class="w-8 h-8 flex items-center justify-center text-themegreen group-hover:text-white group-hover:bg-themegreen group-disabled:bg-transparent group-disabled:text-themegreen/60 rounded-full"
                :class="{ 'border border-themegreen': framedStore.isStreaming }"
              >
                <IconStop v-if="framedStore.isStreaming" />
                <IconSend size="20" v-else />
              </span>
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
  <SettingsModalFramed v-if="isSettingsOn" @close="isSettingsOn = false" />
</template>
<script setup>
import { ref, onMounted, watch, nextTick, computed } from 'vue';
import { useI18n } from 'vue-i18n';
import {
  IconSettings,
  IconDeleteAll,
  IconSend,
  IconStop,
  IconInfo,
  IconCopy,
  IconRetry,
  IconDelete,
  IconArrowRight,
} from '@/components/icons';
import { useTippy } from 'vue-tippy';
import AIMessageSkeleton from '@/components/loading/AIMessageSkeleton.vue';
import ChatErrorMessage from '@/components/chat/ChatErrorMessage.vue';
import Favicon from '/uugpt_favicon_128.webp';
import ChatMessage from '@/components/chat/ChatMessage.vue';
import TypingCursor from '@/components/chat/TypingCursor.vue';
import SettingsModalFramed from '@/components/chat/SettingsModalFramed.vue';
import { useFramedStore } from '@/stores/framedStores.js';
import { useGlobalParamentStore } from '@/stores/globalParamentStores.js';
import { sendMessage, closeCurrentStream } from '@/manages/framedManager.js';
import { toast } from '@/manages/toast';

const { locale, t } = useI18n();
const tippy = useTippy();
const textareaRef = ref(null);
const framedStore = useFramedStore();
const globalParamentStore = useGlobalParamentStore();
const isLoading = ref(false);
const messageListRef = ref(null);
const isInputFocused = ref(false);
const isSettingsOn = ref(false);
const inputLines = ref(1); // 当前输入的行数
const input = ref('');

function handleInput(e) {
  input.value = e.target.value;
  // 计算实际行数
  const value = e.target.value || '';
  const lines = value === '' ? 1 : value.split('\n').length;
  inputLines.value = Math.min(Math.max(1, lines), maxLines.value);
}

watch(
  framedStore.messages,
  () => {
    if (isNearBottom()) {
      scrollToBottom();
    }
  }
);
// 输入框按键处理
function textAreaKeysListener(event) {
  // if(globalParamentStore.isMobile)return;
  // 获取用户设置的发送键和换行键，如果没有值则使用默认值
  const sendKey = framedStore.sendKey || 'Enter';
  const lineBreakKey = framedStore.lineBreakKey || 'Shift+Enter';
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
    send();
    return;
  }
  if (isLineBreakKey) {
    event.preventDefault();
    //进行手动换行
    const textarea = event.target;
    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    textarea.value = textarea.value.substring(0, start) + '\n' + textarea.value.substring(end);
    textarea.selectionStart = textarea.selectionEnd = start + 1;
    textarea.dispatchEvent(new Event('input'));
    return;
  }
}

// 计算最大行数限制（使用 store 中的触屏检测）
const maxLines = computed(() => {
  return globalParamentStore.isTouchDevice ? 4 : 12;
});

// 计算输入框高度（使用触屏检测）
const textareaHeight = computed(() => {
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

onMounted(() => {
  globalParamentStore.isLoading = false;
  // 加载 gtag.js
  const script1 = document.createElement('script');
  script1.async = true;
  script1.src = 'https://www.googletagmanager.com/gtag/js?id=G-4JCE4T7WCH';
  document.head.appendChild(script1);
  // 初始化 gtag
  window.dataLayer = window.dataLayer || [];
  function gtag() {
    dataLayer.push(arguments);
  }
  window.gtag = gtag;
  gtag('js', new Date());
  gtag('config', 'G-4JCE4T7WCH');
  if(framedStore.language==''){
    const browserLang = navigator.language || navigator.userLanguage || 'en'
  const langCode = browserLang.split('-')[0].toLowerCase()
  framedStore.language = langCode;
  }
  locale.value = framedStore.language;

  const urlParams = new URLSearchParams(window.location.search);
    const urlParameter = urlParams.get("aisearch_q");
    if (urlParameter) {
      input.value = urlParameter;
      send()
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
    if (el) el.scrollTop = el.scrollHeight;
  });
}

function send() {
  input.value = input.value.trim();
  if (!input.value.length) return;
  sendMessage(input.value);
  input.value = '';
  // 重置输入框行数和高度
  inputLines.value = 1;
  // 确保 textarea 高度也被重置
  nextTick(() => {
    if (textareaRef.value) {
      textareaRef.value.style.height = '';
    }
  });
}

function updateScrollState() {
  //todo: 实现滚动状态更新
}

function feedbackClick() {
  window.open('https://commonapi.mxfast.com/static/feedback/?app=uugpt', '_blank');
}

function goToChat() {
  window.open('/chat', '_blank');
}

function copyMessage(message) {
  navigator.clipboard
    .writeText(message)
    .then(() => {
      toast.success(t('app.copySuccess', { default: 'Copied' }));
    })
    .catch(err => {
      toast.error(t('app.copyFailed', { default: 'Copy failed' }));
    });
}

function deleteMessage(index) {
  framedStore.messages.splice(index - 1, 2);
}
function retryMessage(index) {
  sendMessage(framedStore.messages[index - 1].content, index);
}

function clear() {
  framedStore.messages = [];
}

function saveSettings() {
  // TODO: 实现保存设置逻辑
  toast.success(t('app.saveSuccess', { default: 'Settings saved successfully' }));
  isSettingsOn.value = false;
}
</script>
