<template>
  <teleport to="body">
    <transition name="fade">
      <div
        class="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm w-screen flex items-end md:items-center justify-center"
        :style="{ height: '100dvh' }"
        @click="emit('close')">
        <div class="relative w-full rounded-t-2xl md:rounded-2xl bg-white md:w-[40rem] flex flex-col"
          :style="{
            height: '85dvh',
            maxHeight: 'calc(100dvh - 2rem)',
            paddingBottom: 'env(safe-area-inset-bottom)'
          }"
          :class="mode === 'link' ? 'max-h-[32.5rem]' : ''" @click.stop>
          <!-- 固定的关闭按钮区域 -->
          <div class="absolute top-3 right-3 z-20">
            <button
              class="p-2 rounded-full hover:bg-gray-100 active:scale-95 transition-colors duration-200 text-textmain/40 z-10"
              @click="emit('close')">
              <IconClose size="20" class="text-textmain/40" />
            </button>
          </div>
          <!-- 设置标题和内容 -->
          <h2 class="text-base font-bold px-[1.55rem] sm:px-8 pt-5 pb-3 sticky top-0 bg-white z-10 rounded-t-2xl flex-shrink-0">
            {{ mode === 'link' ? $t("app.shareLinkTitle", { default: "分享链接" }) : $t("app.shareMessagesPreview") }}
          </h2>
          <div class="flex-1 px-5 sm:px-7 min-h-0 overflow-hidden flex flex-col">
            <!-- 图片模式：显示消息预览 -->
            <div v-if="mode === 'image'" ref="shareImageElement"
              class="border-4 border-gray-200 rounded-lg flex flex-col gap-2 overflow-y-auto min-h-0 flex-1">
              <!-- 分享图片标题 -->
              <div class="flex flex-col border-b border-gray-200 pb-2 py-2 px-4">
                <h2 class="text-base font-bold">
                  {{ $t("app.shareMessagesTitle", { default: "Sharing" }) }}
                </h2>
                <p class="text-xs text-gray-500 mt-0.5">
                  {{ $t("app.shareMessagesLabel", { default: "uuGPT - Multi-Model AI Assistant" }) }} - {{ currentTime
                  }}
                </p>
              </div>
              <!-- 分享消息内容 -->
              <div class="flex flex-col gap-2 pl-4 pr-3 py-2 max-h-[500px] overflow-y-hidden relative shrink-0"
                ref="contentRef">
                <template v-for="(message, index) in shareMessages" :key="index">
                  <template v-if="message.role === 'user'">
                    <div class="flex flex-row-reverse items-end">
                      <div class="rounded-xl text-sm bg-gray-100 px-5 py-2.5 rounded-tr-md max-w-[86%]">
                        <ChatMessage :message="message.content" />
                      </div>
                    </div>
                  </template>
                  <template v-if="message.role === 'assistant'">
                    <!-- 助手头像 -->
                    <button class="cursor-pointer rounded-full w-8 h-8 flex items-center gap-1">
                      <img src="/favicon.ico" alt="UUGPT" class="w-8 h-8 -ml-1" />
                      <span class="text-sm">{{
                        $t("app.assistantname", { default: "uuGPT" })
                      }}</span>
                    </button>
                    <!-- 助手消息内容 -->
                    <div class="text-sm px-0.5">
                      <ChatMessage :message="message.content" />
                    </div>
                  </template>
                </template>

                <!-- 消息内容过长时显示的渐隐效果 -->
                <div v-if="showFade"
                  class="absolute bottom-[-0.125rem] left-0 z-40 w-full h-[5rem] pointer-events-none">
                  <ShadowFadePic :className="'w-full h-full'" />
                  <p class="w-full text-sm text-gray-500 absolute bottom-0 left-0 z-40 text-center">{{
                    $t("app.scanQRCode", {
                      default: "Open the link with QR code to view the full content."
                    }) }}</p>
                </div>

              </div>

              <!-- 分享二维码区 -->
              <div class="p-3 pt-0 mt-4">
                <div class="flex flex-row items-center justify-center sm:justify-between sm:bg-gray-100 p-4 rounded-lg">
                  <div class="hidden sm:flex flex-col">
                    <img src="/favicon.ico" alt="Website Icon" class="w-10 h-10 items-start" />
                    <p class="text-sm text-gray-700 font-bold ml-1 mt-1">
                      {{ $t("app.shareMessagesLabel", { default: "uuGPT - Multi-Model AI Assistant" }) }}
                    </p>
                    <p class="text-sm text-gray-500 ml-1 mt-0.5">
                      {{ $t("app.scanQRCode", { default: "Scan the QR code to continue using uuGPT." }) }}
                    </p>
                  </div>
                  <!-- 二维码 -->
                  <div class="flex flex-col items-center justify-center"
                    :style="{ width: qrCodeSize + 'px', height: qrCodeSize + 'px', minWidth: qrCodeSize + 'px', minHeight: qrCodeSize + 'px' }">
                    <div v-if="!loading_qrcode && shareUrl && !qrcodeError" class="w-full h-full">
                      <QRCode :value="shareUrl" :size="qrCodeSize" :imageSettings="qrCodeImageSettings" />
                    </div>
                    <div v-else @click="retryLoadQrcode" :class="[
                      'w-full h-full flex items-center justify-center rounded-lg border-2 transition-colors',
                      qrcodeError && !loading_qrcode
                        ? 'bg-gray-100 border-gray-300 cursor-pointer hover:bg-gray-200 active:bg-gray-300'
                        : 'bg-gray-100 border-gray-200'
                    ]"
                      :title="qrcodeError && !loading_qrcode ? $t('app.clickToRetry', { default: 'Click to retry' }) : ''">
                      <IconLoading v-if="loading_qrcode" :size="Math.floor(qrCodeSize * 0.4)"
                        class="text-gray-400 animate-spin" />
                      <IconQR v-else :size="Math.floor(qrCodeSize * 0.4)" class="text-gray-400" />
                    </div>
                  </div>
                </div>
              </div>
            </div>
            <!-- 链接模式：显示链接输入框 -->
            <div v-else class="flex flex-col gap-4 flex-1 min-h-0 overflow-y-auto">
              <!-- 链接输入框区域 -->
              <div class="flex flex-col gap-3 pt-2">
                <div class="flex items-center gap-2 p-3 border-2 border-gray-200 rounded-lg bg-gray-50">
                  <input ref="linkInputRef" type="text" :value="shareUrl" readonly
                    class="flex-1 bg-transparent border-none outline-none text-sm text-gray-700"
                    :placeholder="$t('app.loadingLink', { default: '正在加载链接...' })" />
                  <button v-if="shareUrl" @click="copyLinkOnly" :disabled="isButtonsDisabled"
                    class="p-2 rounded-lg transition-colors duration-200" :class="[
                      isButtonsDisabled
                        ? 'cursor-not-allowed opacity-50 bg-gray-200 text-gray-400'
                        : 'cursor-pointer text-themegreen hover:bg-themegreen/10 active:scale-95'
                    ]" :title="$t('app.copy', { default: '复制' })">
                    <IconCopy size="18" />
                  </button>
                </div>
                <p class="text-xs text-gray-500 pl-3">
                  {{ $t("app.shareLinkDescription", { default: "复制此链接分享给他人，他们可以通过链接查看完整的对话内容。" }) }}
                </p>
              </div>

              <!-- 二维码区域 -->
              <div class="flex flex-col gap-3 flex-1 justify-center">
                <label class="text-sm font-medium text-gray-700 text-center">
                  {{ $t("app.shareLinkQRCodeHint", { default: "扫描二维码打开链接，通过分享菜单分享给他人" }) }}
                </label>
                <div class="flex flex-row items-center justify-center">
                  <!-- <div class="flex flex-col">
                    <img src="/favicon.ico" alt="Website Icon" class="w-10 h-10 items-start" />
                    <p class="text-sm text-gray-700 font-bold ml-1 mt-1">
                      {{ $t("app.shareMessagesLabel", { default: "uuGPT - Multi-Model AI Assistant" }) }}
                    </p>
                    <p class="text-sm text-gray-500 ml-1 mt-0.5">
                      {{ $t("app.scanQRCode", { default: "Scan the QR code to continue using uuGPT." }) }}
                    </p>
                  </div> -->
                  <!-- 二维码 -->
                  <div class="flex flex-col items-center justify-center flex-shrink-0"
                    :style="{ width: qrCodeSize + 'px', height: qrCodeSize + 'px', minWidth: qrCodeSize + 'px', minHeight: qrCodeSize + 'px' }">
                    <div v-if="!loading_qrcode && shareUrl && !qrcodeError" class="w-full h-full">
                      <QRCode :value="shareUrl" :size="qrCodeSize" :imageSettings="qrCodeImageSettings" />
                    </div>
                    <div v-else @click="retryLoadQrcode" :class="[
                      'w-full h-full flex items-center justify-center rounded-lg border-2 transition-colors',
                      qrcodeError && !loading_qrcode
                        ? 'bg-gray-100 border-gray-300 cursor-pointer hover:bg-gray-200 active:bg-gray-300'
                        : 'bg-gray-100 border-gray-200'
                    ]"
                      :title="qrcodeError && !loading_qrcode ? $t('app.clickToRetry', { default: 'Click to retry' }) : ''">
                      <IconLoading v-if="loading_qrcode" :size="Math.floor(qrCodeSize * 0.4)"
                        class="text-gray-400 animate-spin" />
                      <IconQR v-else :size="Math.floor(qrCodeSize * 0.4)" class="text-gray-400" />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
          <!-- 分享按钮区 -->
          <div class="px-5 sm:px-7 py-3 flex flex-row-reverse gap-2 text-sm flex-shrink-0 bg-white border-t border-gray-100">
            <!-- 图片模式按钮 -->
            <template v-if="mode === 'image'">
              <button @click="shareImage" :disabled="isButtonsDisabled" :class="[
                'transition-all duration-300 px-4 py-2 rounded-lg flex items-center gap-2',
                isButtonsDisabled
                  ? 'cursor-not-allowed opacity-50 bg-gray-300 text-gray-500'
                  : 'cursor-pointer text-white bg-themegreen hover:bg-themegreenhover active:scale-95'
              ]">
                <IconLoading v-if="isLoading" size="16" class="animate-spin" />
                <IconShare v-else size="16" />
                <span class="text-sm">{{
                  $t("app.share", { default: "Share" })
                }}</span>
              </button>
              <button @click="copyImageToClipboard" :disabled="isButtonsDisabled" :class="[
                'transition-all duration-300 px-4 py-2 rounded-lg flex items-center gap-2',
                isButtonsDisabled
                  ? 'cursor-not-allowed opacity-50 bg-gray-100 text-gray-400 border border-gray-200'
                  : 'cursor-pointer text-themegreen border border-themegreyborder hover:bg-themegreen/10 active:scale-95'
              ]">
                <IconLoading v-if="isLoading" size="16" class="animate-spin" />
                <IconCopy v-else size="16" />
                <span class="text-sm">{{
                  $t("app.copy", { default: "Copy" })
                }}</span>
              </button>
            </template>
            <!-- 链接模式按钮 -->
            <template v-else>
              <button @click="shareLink" :disabled="isButtonsDisabled" :class="[
                'transition-all duration-300 px-4 py-2 rounded-lg flex items-center gap-2',
                isButtonsDisabled
                  ? 'cursor-not-allowed opacity-50 bg-gray-300 text-gray-500'
                  : 'cursor-pointer text-white bg-themegreen hover:bg-themegreenhover active:scale-95'
              ]">
                <IconLoading v-if="isLoading" size="16" class="animate-spin" />
                <IconShare v-else size="16" />
                <span class="text-sm">{{
                  $t("app.share", { default: "Share" })
                }}</span>
              </button>
              <button @click="copyLink" :disabled="isButtonsDisabled" :class="[
                'transition-all duration-300 px-4 py-2 rounded-lg flex items-center gap-2',
                isButtonsDisabled
                  ? 'cursor-not-allowed opacity-50 bg-gray-100 text-gray-400 border border-gray-200'
                  : 'cursor-pointer text-themegreen border border-themegreyborder hover:bg-themegreen/10 active:scale-95'
              ]">
                <IconLoading v-if="isLoading" size="16" class="animate-spin" />
                <IconCopy v-else size="16" />
                <span class="text-sm">{{
                  $t("app.copy", { default: "Copy" })
                }}</span>
              </button>
            </template>
          </div>
        </div>
      </div>
    </transition>
    <!-- 隐藏的截图元素，用于截图，始终完全展开 -->
    <!-- 使用 position: fixed 和 left: -9999px 将元素移到屏幕外，但保持可见以便 html2canvas 截图 -->
    <div ref="hiddenShareImageElement" class="fixed" style="left: -9999px; top: 0; pointer-events: none; z-index: -1;">
      <div ref="hiddenShareImageContent" class="rounded-lg flex flex-col gap-2 overflow-visible h-auto">
        <!-- 分享图片标题 -->
        <div class="flex flex-col border-b border-gray-200 pb-2 py-2 px-4">
          <span class="font-bold">
            {{ $t("app.shareMessagesTitle", { default: "Sharing" }) }}
          </span>
          <span class="text-xs text-gray-500 mt-[2px]">
            {{ $t("app.shareMessagesLabel", { default: "uuGPT - Multi-Model AI Assistant" }) }} - {{ currentTime }}
          </span>
        </div>
        <!-- 分享消息内容 -->
        <div class="flex flex-col gap-2 pl-4 pr-3 py-2 overflow-visible relative">
          <template v-for="(message, index) in shareMessages" :key="index">
            <template v-if="message.role === 'user'">
              <div class="flex flex-row-reverse items-end">
                <span
                  class="rounded-xl text-sm bg-gray-100 px-5 min-h-[2.25rem] h-auto py-2.5 rounded-tr-md max-w-[86%]">
                  {{ message.content }}
                </span>
              </div>
            </template>
            <template v-if="message.role === 'assistant'">
              <!-- 助手头像 -->
              <div class="flex flex-row items-start gap-1">
                <img src="/favicon.ico" alt="UUGPT" class="w-8 h-8" />
                <!-- 助手消息内容 -->
                <div class="text-sm">
                  <ChatMessage :message="message.content" />
                </div>
              </div>

            </template>
          </template>

          <!-- 消息内容过长时显示的渐隐效果 -->
          <!-- 在隐藏元素中，如果内容超过一定高度，也显示渐隐效果 -->
          <div v-if="showFade" class="absolute bottom-[-0.125rem] left-0 z-40 w-full h-[5rem] pointer-events-none">
            <ShadowFadePic :className="'w-full h-full'" />
            <p class="hidden w-full text-sm text-gray-500 absolute bottom-0 left-0 z-40 text-center">{{
              $t("app.scanQRCode", {
                default: "Open the link to view the full content."
              }) }}</p>
          </div>
        </div>
        <!-- 分享二维码区 -->
        <div class="p-3 pt-0 mt-4">
          <div class="flex flex-row items-center justify-center sm:justify-between sm:bg-gray-100 p-4 rounded-lg">
            <div class="hidden sm:flex flex-col">
              <img src="/favicon.ico" alt="Website Icon" class="w-10 h-10 items-start" />
              <p class="text-sm text-gray-700 font-bold ml-1 mt-1">
                {{ $t("app.shareMessagesLabel", { default: "uuGPT - Multi-Model AI Assistant" }) }}
              </p>
              <p class="text-sm text-gray-500 ml-1 mt-0.5">
                {{ $t("app.scanQRCode", { default: "Scan the QR code to continue using uuGPT." }) }}
              </p>
            </div>
            <!-- 二维码 -->
            <div class="flex flex-col items-center justify-center"
              :style="{ width: qrCodeSize + 'px', height: qrCodeSize + 'px', minWidth: qrCodeSize + 'px', minHeight: qrCodeSize + 'px' }">
              <div v-if="!loading_qrcode && shareUrl && !qrcodeError" class="w-full h-full">
                <QRCode :value="shareUrl" :size="qrCodeSize" :imageSettings="qrCodeImageSettings" />
              </div>
              <div v-else
                class="w-full h-full flex items-center justify-center bg-gray-100 rounded-lg border-2 border-gray-200">
                <IconLoading v-if="loading_qrcode" :size="Math.floor(qrCodeSize * 0.4)"
                  class="text-gray-400 animate-spin" />
                <IconQR v-else :size="Math.floor(qrCodeSize * 0.4)" class="text-gray-400" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </teleport>
</template>
<script setup>
import { ref, defineProps, defineEmits, onMounted, onBeforeUnmount, nextTick, watch } from "vue";
import { useI18n } from "vue-i18n";
import { IconClose, IconCopy, IconShare, ShadowFadePic, IconQR, IconLoading } from "@/components/icons";
import ChatMessage from "@/components/chat/ChatMessage.vue";
import { getShortUrl, notifyShareMessages } from "@/manages/chatManager";
import QRCode from 'qrcode.vue'
import { computed } from "vue";
import { useChatStore } from "@/stores/chatStores";
import { toast } from "@/manages/toast";
import html2canvas from 'html2canvas';
const { t, locale } = useI18n();
const emit = defineEmits(["close"]);
const chatStore = useChatStore();
const props = defineProps({
  shareMessagesIndexs: {
    type: Array,
    required: true,
  },
  mode: {
    type: String,
    default: 'image',
    validator: (v) => ['image', 'link'].includes(v)
  }
});
const imgData = ref('');

const convertToImage = async (silent = false) => {
  try {
    // 检查二维码是否已加载完成，如果未完成则不截图
    if (loading_qrcode.value || !shareUrl.value || qrcodeError.value) {
      // QR code not loaded, skip screenshot
      return null;
    }

    // 使用隐藏元素进行截图，避免闪烁
    const hiddenContainer = hiddenShareImageElement.value;
    const hiddenElement = hiddenShareImageContent.value;
    const visibleElement = shareImageElement.value;

    if (!hiddenElement || !hiddenContainer) {
      if (!silent) {
        toast.error(t('app.screenshotFailed', { default: 'Screenshot failed' }));
      }
      return null;
    }

    if (!visibleElement) {
      if (!silent) {
        toast.error(t('app.screenshotFailed', { default: 'Screenshot failed' }));
      }
      return null;
    }

    // 同步隐藏元素的宽度与可见元素一致
    const visibleWidth = visibleElement.offsetWidth || visibleElement.clientWidth || 0;
    if (visibleWidth > 0) {
      // 设置隐藏容器的宽度，确保内部元素能正确计算
      hiddenContainer.style.width = `${visibleWidth}px`;
      hiddenElement.style.width = `${visibleWidth}px`;
    }

    // 等待样式应用和布局更新
    await nextTick();
    // 额外等待一下，确保所有内容（特别是二维码）都已渲染
    // 注意：二维码渲染检查已在函数开头完成，这里只需要等待布局更新
    await new Promise(resolve => setTimeout(resolve, 100));

    // 获取隐藏元素的实际尺寸
    const scrollHeight = hiddenElement.scrollHeight || hiddenElement.offsetHeight || hiddenElement.clientHeight || 0;
    const scrollWidth = hiddenElement.scrollWidth || hiddenElement.offsetWidth || visibleWidth || 0;

    if (scrollHeight === 0 || scrollWidth === 0) {
      if (!silent) {
        toast.error(t('app.screenshotFailed', { default: 'Screenshot failed' }));
      }
      return null;
    }

    // 为边框留出额外空间，高度和宽度各增加8px
    // 根据分享消息数量动态增加高度（每个消息增加8px）
    const canvasHeight = scrollHeight + 8 + (shareMessages.value.length * 10);
    const canvasWidth = scrollWidth + 8;

    // 使用 html2canvas 截图隐藏元素（元素已在屏幕外，无需移动位置）
    // 注意：html2canvas 内部可能会使用 document.write()，这是库的行为，无法完全避免
    // 这个警告不会影响功能，可以忽略
    const canvas = await html2canvas(hiddenElement, {
      scrollY: 0,
      scrollX: 0,
      height: canvasHeight,
      width: canvasWidth,
      // useCORS: true,
      allowTaint: true,
      logging: false,
      scale: 2, // 提高图片质量
      backgroundColor: '#ffffff',
      // 尝试减少 document.write 的使用
      foreignObjectRendering: false
    });

    // 转换为图片
    imgData.value = canvas.toDataURL('image/png');
    return imgData.value;
  } catch (error) {
    if (!silent) {
      toast.error(t('app.screenshotFailed', { default: 'Screenshot failed' }));
    }
    return null;
  }
}

const loading_qrcode = ref(true);
const qrcodeError = ref(false);
let qrcodeTimeout = null;

// 根据分享消息索引获取分享消息
const shareMessages = ref([]);
const shareMids = ref([]);
const shareImageElement = ref(null);
const hiddenShareImageElement = ref(null);
const hiddenShareImageContent = ref(null);
const linkInputRef = ref(null);
const currentTime = ref(new Date().toLocaleString());
const shareUrl = ref("");

// 请求状态跟踪，避免重复请求
const isRequestingShortUrl = ref(false);
const isNotifyingShare = ref(false);
const hasRequestedShortUrl = ref(false);
const hasNotifiedShare = ref(false);

// 判断按钮是否应该禁用：当二维码正在加载、出错或没有短链接时禁用
const isButtonsDisabled = computed(() => {
  return loading_qrcode.value || !shareUrl.value || qrcodeError.value;
});

// 判断是否正在加载（用于显示 loading 图标）
const isLoading = computed(() => {
  return loading_qrcode.value || isRequestingShortUrl.value;
});

// 渐隐显示控制（当父容器高度达到 500px 且内容溢出时显示）
const contentRef = ref(null);
const showFade = ref(false);
let resizeObserver = null;

// 根据屏幕宽度响应式调整二维码尺寸（sm: 640px）
const isSm = ref(false);
// 链接模式下使用固定的大尺寸二维码，图片模式下根据屏幕尺寸调整
const qrCodeSize = computed(() => {
  if (props.mode === 'link') {
    return 200; // 链接模式固定使用200px
  }
  return isSm.value ? 120 : 200;
});

// 二维码中心图片设置（随尺寸动态居中）
const qrIconSize = 28;
const qrCodeImageSettings = computed(() => {
  const offset = Math.floor((qrCodeSize.value - qrIconSize) / 2);
  return {
    src: "/favicon.ico",
    height: qrIconSize,
    width: qrIconSize,
    x: offset,
    y: offset,
    excavate: true,
  };
});

const updateFade = () => {
  const el = contentRef.value;
  if (!el) {
    // console.log('[SharePreviewModal] updateFade: no contentRef element');
    showFade.value = false;
    return;
  }
  const clientHeight = el.clientHeight || 0;
  const scrollHeight = el.scrollHeight || 0;
  const offsetHeight = el.offsetHeight || 0;
  const rect = el.getBoundingClientRect();
  const computed = typeof window !== 'undefined' ? window.getComputedStyle(el) : null;
  const maxHeight = computed ? computed.maxHeight : 'n/a';
  // 小屏下可见高度达不到 1000，但内容很长时也应显示渐隐：根据是否溢出判断
  const condition = scrollHeight > clientHeight;
  showFade.value = condition;
};
const updateScreen = () => {
  if (typeof window === 'undefined') return;
  isSm.value = window.innerWidth >= 640;
};
onMounted(async () => {
  console.log('[SharePreviewModal] onMounted',chatStore.current_message_list); 
  nextTick(async () => {
    try { updateFade(); } catch (e) { toast.error(t('app.screenshotFailed', { default: 'Screenshot failed' })); }
    // 初始化屏幕断点状态
    try { updateScreen(); } catch (_) { }
    if (window.ResizeObserver && contentRef.value) {
      resizeObserver = new ResizeObserver(() => updateFade());
      resizeObserver.observe(contentRef.value);
    }
    window.addEventListener('resize', updateFade);
    window.addEventListener('resize', updateScreen);
  });
  props.shareMessagesIndexs.forEach((index) => {
    let m = chatStore.current_message_list[index];
    shareMessages.value.push({ role: m.role, content: m.content });
    shareMids.value.push(m.mid);
  })

  // 生成 mids 的唯一标识，用于判断是否需要重新请求
  const midsKey = shareMids.value.join(',');

  // 只在未请求过或 mids 变化时才请求
  if (!hasRequestedShortUrl.value || shareUrl.value === "") {
    // 设置二维码加载超时（5秒）
    qrcodeTimeout = setTimeout(() => {
      if (loading_qrcode.value) {
        // QR code load timeout, show placeholder
        loading_qrcode.value = false;
        qrcodeError.value = true;
      }
    }, 5000);

    // 避免重复请求短链接
    if (!isRequestingShortUrl.value) {
      isRequestingShortUrl.value = true;
      hasRequestedShortUrl.value = true;

      getShortUrl(shareMids.value).then((data) => {
        if (qrcodeTimeout) {
          clearTimeout(qrcodeTimeout);
          qrcodeTimeout = null;
        }
        shareUrl.value = data;
        loading_qrcode.value = false;
        isRequestingShortUrl.value = false;
        // 截图将由 watch 监听二维码加载状态后自动触发
      }).catch((error) => {
        if (qrcodeTimeout) {
          clearTimeout(qrcodeTimeout);
          qrcodeTimeout = null;
        }

        toast.error(t('app.getShortUrlFailed', { default: 'Get short URL failed' }));
        loading_qrcode.value = false;
        qrcodeError.value = true;
        isRequestingShortUrl.value = false;
        hasRequestedShortUrl.value = false; // 失败后允许重试
        // 获取失败时不截图（因为二维码未加载）
      });
    }
  } else {
    // 如果已经有短链接，直接使用
    loading_qrcode.value = false;
  }

  // 避免重复通知分享消息
  if (!hasNotifiedShare.value && !isNotifyingShare.value) {
    isNotifyingShare.value = true;
    hasNotifiedShare.value = true;

    notifyShareMessages(shareMids.value).catch((error) => {
      toast.error(t('app.notifyShareMessagesFailed', { default: 'Notify share messages failed' }));
      hasNotifiedShare.value = false; // 失败后允许重试
    }).finally(() => {
      isNotifyingShare.value = false;
    });
  }
});

// 重新加载二维码
const retryLoadQrcode = () => {
  // 只有在出错且不在加载中时才允许重试
  if (qrcodeError.value && !loading_qrcode.value && !isRequestingShortUrl.value) {
    // 重置状态
    qrcodeError.value = false;
    loading_qrcode.value = true;
    shareUrl.value = "";
    hasRequestedShortUrl.value = false;
    imgData.value = ""; // 清除之前的图片

    // 设置二维码加载超时（5秒）
    if (qrcodeTimeout) {
      clearTimeout(qrcodeTimeout);
    }
    qrcodeTimeout = setTimeout(() => {
      if (loading_qrcode.value) {
        // QR code load timeout, show placeholder
        loading_qrcode.value = false;
        qrcodeError.value = true;
      }
    }, 5000);

    // 重新请求短链接
    isRequestingShortUrl.value = true;
    hasRequestedShortUrl.value = true;

    getShortUrl(shareMids.value).then((data) => {
      if (qrcodeTimeout) {
        clearTimeout(qrcodeTimeout);
        qrcodeTimeout = null;
      }
      shareUrl.value = data;
      loading_qrcode.value = false;
      isRequestingShortUrl.value = false;
      // 截图将由 watch 监听二维码加载状态后自动触发
    }).catch((error) => {
      if (qrcodeTimeout) {
        clearTimeout(qrcodeTimeout);
        qrcodeTimeout = null;
      }
      toast.error(t('app.getShortUrlFailed', { default: 'Get short URL failed' }));
      loading_qrcode.value = false;
      qrcodeError.value = true;
      isRequestingShortUrl.value = false;
      hasRequestedShortUrl.value = false; // 失败后允许重试
    });
  }
};

onBeforeUnmount(() => {
  window.removeEventListener('resize', updateFade);
  window.removeEventListener('resize', updateScreen);
  if (resizeObserver && contentRef.value) {
    try { resizeObserver.unobserve(contentRef.value); } catch (e) { }
    try { resizeObserver.disconnect(); } catch (e) { }
  }
  if (qrcodeTimeout) {
    clearTimeout(qrcodeTimeout);
    qrcodeTimeout = null;
  }
});

// 监听 shareMessages 变化来更新渐隐效果
watch(() => shareMessages.value, () => nextTick(updateFade), { deep: true });

// 监听二维码加载状态，当二维码加载完成后自动截图（仅图片模式）
watch([loading_qrcode, shareUrl, qrcodeError, () => props.mode], async ([loading, url, error, mode]) => {
  // 仅在图片模式下，当二维码加载完成（不再加载、有URL、无错误）时，自动生成图片
  if (mode === 'image' && !loading && url && !error) {
    // 等待一下确保二维码完全渲染（二维码组件需要时间渲染）
    await nextTick();
    setTimeout(async () => {
      // 生成聊天记录图片
      if (!imgData.value) {
        await convertToImage();
      }
    }, 1000);
  }
});

// Debug helpers (exposed on window for quick inspection in DevTools)
const getFadeMetrics = () => {
  const el = contentRef.value;
  if (!el) return { hasElement: false };
  const rect = el.getBoundingClientRect();
  const computed = typeof window !== 'undefined' ? window.getComputedStyle(el) : null;
  return {
    hasElement: true,
    clientHeight: el.clientHeight,
    scrollHeight: el.scrollHeight,
    offsetHeight: el.offsetHeight,
    rect: { width: rect.width, height: rect.height, top: rect.top, left: rect.left },
    maxHeight: computed ? computed.maxHeight : 'n/a',
    classList: Array.from(el.classList || []),
    showFade: showFade.value,
  };
};

async function shareImage() {
  // 如果按钮被禁用（二维码未加载），直接返回
  if (isButtonsDisabled.value) {
    return;
  }

  // 先确保图片已生成
  if (!imgData.value) {
    await convertToImage();
  }

  if (!imgData.value) {
    toast.error(t('app.shareFailed', { default: 'Share failed' }));
    return;
  }

  let blob = await createBlob();
  if (!blob) {
    toast.error(t('app.shareFailed', { default: 'Share failed' }));
    return;
  }
  const hasNavigator = !!(navigator.share !== undefined && navigator.canShare !== undefined && navigator.canShare({ files: [new File([blob], 'share.png', { type: 'image/png' })] }));
  const hasBrige = !!(window.maxthon !== undefined && typeof window.maxthon.share === 'function');
  // 使用 Web Share API 分享图片
  if (hasNavigator) {
    try {
      const file = new File([blob], 'share.png', { type: 'image/png' });
      await navigator.share({
        files: [file],
        title: t('app.shareMessagesTitle', { default: 'Sharing' }),
        text: t('app.shareMessagesLabel', { default: 'uuGPT - Multi-Model AI Assistant' })
      });
      toast.success(t('app.shareSuccess', { default: 'Share success' }));
    } catch (err) {
      if (err.name !== 'AbortError') {
        toast.error(t('app.shareFailed', { default: 'Share failed' }));
      }
    }
  } else if (hasBrige) {
    const data = {
      title: t('app.shareMessagesTitle', { default: 'Sharing' }),
      text: t('app.shareMessagesLabel', { default: 'uuGPT - Multi-Model AI Assistant' }),
      url: shareUrl.value
    }
    const shareData = {
      ...data,
      files: [{
        name: 'share.png',
        type: 'image/png',
        data: imgData.value,
      }],
    };
    try{
      await window.maxthon.share(JSON.stringify(shareData));
      //toast.success(t('app.shareSuccess', { default: 'Share success' }));
    }catch(err){
      toast.error(t('app.shareFailed', { default: 'Share failed' }));
    }
  } else {
    // 降级方案：复制到剪贴板
    await copyImageToClipboard();
  }
}

async function copyImageToClipboard() {
  // 如果按钮被禁用（二维码未加载），直接返回
  if (isButtonsDisabled.value) {
    return;
  }

  // 先确保图片已生成
  if (!imgData.value) {
    await convertToImage();
  }

  if (!imgData.value) {
    toast.error(t('app.copyFailed', { default: 'Copy failed' }));
    return;
  }

  let blob = await createBlob();
  if (!blob) {
    toast.error(t('app.copyFailed', { default: 'Copy failed' }));
    return;
  }

  // 复制到剪贴板
  try {
    await navigator.clipboard.write([
      new ClipboardItem({
        [blob.type]: blob,
      }),
    ]);
    toast.success(t('app.copySuccess', { default: 'Copy success' }));
  } catch (err) {
    toast.error(t('app.copyFailed', { default: 'Copy failed' }));
  }
}

async function downloadImage() {
  let blob = await createBlob();
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'snapshot.png';
  a.click();
  URL.revokeObjectURL(url);
}

// 只复制链接本身（不带文字说明）
async function copyLinkOnly() {
  // 如果按钮被禁用（二维码未加载），直接返回
  if (isButtonsDisabled.value) {
    return;
  }

  if (!shareUrl.value) {
    toast.error(t('app.copyFailed', { default: 'Copy failed' }));
    return;
  }

  try {
    await navigator.clipboard.writeText(shareUrl.value);
    toast.success(t('app.copySuccess', { default: 'Copy success' }));
  } catch (err) {
    // 降级方案：使用传统方法
    try {
      if (linkInputRef.value) {
        const textArea = document.createElement('textarea');
        textArea.value = shareUrl.value;
        textArea.style.position = 'fixed';
        textArea.style.left = '-9999px';
        document.body.appendChild(textArea);
        textArea.select();
        textArea.setSelectionRange(0, 99999);
        document.execCommand('copy');
        document.body.removeChild(textArea);
        toast.success(t('app.copySuccess', { default: 'Copy success' }));
      } else {
        toast.error(t('app.copyFailed', { default: 'Copy failed' }));
      }
    } catch (fallbackErr) {
      toast.error(t('app.copyFailed', { default: 'Copy failed' }));
    }
  }
}

// 复制链接到剪贴板（带文字说明）
async function copyLink() {
  // 如果按钮被禁用（二维码未加载），直接返回
  if (isButtonsDisabled.value) {
    return;
  }

  if (!shareUrl.value) {
    toast.error(t('app.copyFailed', { default: 'Copy failed' }));
    return;
  }

  // 生成包含说明文字和链接的文本
  const linkText = t('app.shareLinkText', { link: shareUrl.value, default: `uuGPT conversation link: ${shareUrl.value}` });

  try {
    await navigator.clipboard.writeText(linkText);
    toast.success(t('app.copySuccess', { default: 'Copy success' }));
  } catch (err) {
    // 降级方案：使用传统方法
    try {
      if (linkInputRef.value) {
        // 创建一个临时文本区域来复制包含说明文字的完整文本
        const textArea = document.createElement('textarea');
        textArea.value = linkText;
        textArea.style.position = 'fixed';
        textArea.style.left = '-9999px';
        document.body.appendChild(textArea);
        textArea.select();
        textArea.setSelectionRange(0, 99999);
        document.execCommand('copy');
        document.body.removeChild(textArea);
        toast.success(t('app.copySuccess', { default: 'Copy success' }));
      } else {
        toast.error(t('app.copyFailed', { default: 'Copy failed' }));
      }
    } catch (fallbackErr) {
      toast.error(t('app.copyFailed', { default: 'Copy failed' }));
    }
  }
}

// 分享链接
async function shareLink() {
  // 如果按钮被禁用（二维码未加载），直接返回
  if (isButtonsDisabled.value) {
    return;
  }

  if (!shareUrl.value) {
    toast.error(t('app.shareFailed', { default: 'Share failed' }));
    return;
  }

  // 生成包含说明文字和链接的文本
  const linkText = t('app.shareLinkText', { link: shareUrl.value, default: `uuGPT conversation link: ${shareUrl.value}` });

  const hasNavigator = typeof navigator !== 'undefined';
  const shareTextSupported = hasNavigator && navigator.share;
  const hasBridge = !!(window.maxthon !== undefined && typeof window.maxthon.share === 'function');

  // 链接模式下直接分享文本+链接，不需要生成图片
  // 退化为仅文本+链接的原生分享
  if (shareTextSupported) {
    try {
      await navigator.share({
        title: t('app.shareMessagesTitle', { default: 'Sharing' }),
        text: linkText,
        url: shareUrl.value
      });
      toast.success(t('app.shareSuccess', { default: 'Share success' }));
      return;
    } catch (err) {
      if (err.name === 'AbortError') return;
      // 失败则继续尝试其他方案
    }
  }

  // Maxthon Bridge 分享（仅文本+链接）
  if (hasBridge) {
    const data = {
      title: t('app.shareMessagesTitle', { default: 'Sharing' }),
      text: linkText,
      url: shareUrl.value
    };
    try {
      await window.maxthon.share(JSON.stringify(data));
      //toast.success(t('app.shareSuccess', { default: 'Share success' }));
      return;
    } catch (err) {
      // 失败则继续尝试复制
    }
  }

  // 最终降级：复制链接
  await copyLink();
}

async function createBlob() {
  if (!imgData.value) return;
  try {
    // 提取 Base64 数据和 MIME 类型
    const parts = imgData.value.split(";base64,");
    const mimeType = parts[0].split(":")[1]; // 例如 "image/png"
    const base64Data = parts[1];
    // 将 Base64 转换为二进制数据
    const byteCharacters = atob(base64Data);
    const byteArrays = [];
    for (let offset = 0; offset < byteCharacters.length; offset += 512) {
      const slice = byteCharacters.slice(offset, offset + 512);
      const byteNumbers = new Array(slice.length);
      for (let i = 0; i < slice.length; i++) {
        byteNumbers[i] = slice.charCodeAt(i);
      }
      const byteArray = new Uint8Array(byteNumbers);
      byteArrays.push(byteArray);
    }
    // 创建 Blob 对象
    return new Blob(byteArrays, { type: mimeType });
  } catch (err) {
    toast.error(t('app.copyFailed', { default: 'Copy failed' }));
  }
}







</script>

<style scoped></style>
