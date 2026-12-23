<template>
  <teleport to="body">
    <transition name="fade">
      <div
        class="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm w-screen flex items-end md:items-center justify-center"
        :style="{ height: '100dvh' }"
        @click="close"
      >
        <div
          class="relative w-full md:w-[40rem] rounded-t-2xl md:rounded-2xl bg-white"
          :style="{
            height: '85dvh',
            maxHeight: 'calc(100dvh - 2rem)',
            paddingBottom: 'env(safe-area-inset-bottom)'
          }"
          @click.stop
        >
          <!-- 固定的关闭按钮区域 -->
          <div class="absolute top-3 right-3 z-20">
            <button
              class="p-2 rounded-full hover:bg-gray-100 active:scale-95 transition-colors duration-200 text-textmain/40 z-10"
              @click="close"
            >
              <IconClose size="20" class="text-textmain/40" />
            </button>
          </div>
          <!-- 设置标题和内容 -->
          <h2
            class="text-xl font-bold px-[1.55rem] sm:px-8 pt-5 pb-3 sticky top-0 bg-white z-10 rounded-t-2xl"
          >
            {{ $t("settings.title") }}
          </h2>
          <div
            class="px-6 sm:px-8 flex flex-col gap-4 py-4 overflow-y-auto scroll-fade min-h-0 h-[calc(100%-5rem)]"
            v-scroll-fade
          >
            <!-- 语言选择 -->
            <div
              class="w-full py-3 px-4 rounded-lg shadow flex flex-col md:flex-row justify-between items-start md:items-center md:gap-4 gap-2 border border-themegreyborder"
            >
              <span class="text-sm font-bold text-gray-500 md:text-themegrey">{{
                $t("settings.language")
              }}</span>
              <!-- 自定义样式的 select 容器 -->
              <div class="relative md:max-w-[15rem] w-full text-sm">
                <select
                  ref="languageSelectRef"
                  v-model="selectedLanguage"
                  @change="saveLanguage"
                  @focus="isLanguageSelectFocused = true"
                  @blur="isLanguageSelectFocused = false"
                  class="w-full py-2 pl-3 pr-10 rounded-lg bg-secondary border border-gray-100 focus:border-themegreen focus:outline-none focus:ring-2 focus:ring-themegreen/20 appearance-none cursor-pointer transition-all"
                >
                  <option value="zh">中文 (Chinese)</option>
                  <option value="en">English (English)</option>
                  <option value="es">Español (Spanish)</option>
                  <option value="fr">Français (French)</option>
                  <option value="de">Deutsch (German)</option>
                  <option value="ja">日本語 (Japanese)</option>
                  <option value="ko">한국어 (Korean)</option>
                  <option value="ru">Русский (Russian)</option>
                  <option value="pt">Português (Portuguese)</option>
                  <option value="it">Italiano (Italian)</option>
                  <option value="ar">العربية (Arabic)</option>
                  <option value="hi">हिन्दी (Hindi)</option>
                  <option value="tr">Türkçe (Turkish)</option>
                  <option value="vi">Tiếng Việt (Vietnamese)</option>
                  <option value="th">ไทย (Thai)</option>
                  <option value="pl">Polski (Polish)</option>
                  <option value="nl">Nederlands (Dutch)</option>
                  <option value="sv">Svenska (Swedish)</option>
                  <option value="fi">Suomi (Finnish)</option>
                  <option value="no">Norsk (Norwegian)</option>
                  <option value="da">Dansk (Danish)</option>
                  <option value="id">Indonesia (Indonesian)</option>
                  <option value="ms">Bahasa Malaysia (Malay)</option>
                  <option value="hi">हिन्दी (Hindi)</option>
                  <option value="tr">Türkçe (Turkish)</option>
                  <option value="vi">Tiếng Việt (Vietnamese)</option>
                  <option value="th">ไทย (Thai)</option>
                  <option value="pl">Polski (Polish)</option>
                  <option value="nl">Nederlands (Dutch)</option>
                  <option value="sv">Svenska (Swedish)</option>
                </select>
                <!-- 自定义下拉箭头 -->
                <div
                  class="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none"
                >
                  <IconChevronDown
                    size="16"
                    class="text-gray-500 transition-transform duration-200"
                    :class="{ 'rotate-180': isLanguageSelectFocused }"
                  />
                </div>
              </div>
            </div>
            <!-- 按键设置 -->
            <div
              class="w-full py-3 px-4 rounded-lg shadow flex flex-col md:gap-4 gap-6 border border-themegreyborder"
            >
              <div
                class="w-full flex flex-col md:flex-row justify-between items-start md:items-center md:gap-4 gap-2"
              >
                <span class="text-sm font-bold pl-1 md:pl-0 text-gray-500 md:text-themegrey">{{
                  $t("settings.sendKey")
                }}</span>
                <div class="relative md:max-w-[15rem] w-full text-sm">
                  <select
                    v-model="selectedSendKey"
                    @change="saveSendKey"
                    @focus="isSendKeySelectFocused = true"
                    @blur="isSendKeySelectFocused = false"
                    class="w-full py-2 pl-3 pr-10 rounded-lg bg-secondary border border-gray-100 focus:border-themegreen focus:outline-none focus:ring-2 focus:ring-themegreen/20 appearance-none cursor-pointer transition-all"
                  >
                    <option v-show="framedStore.lineBreakKey !== 'Enter'" value="Enter">Enter</option>
                    <option v-show="framedStore.lineBreakKey !== 'Shift+Enter'" value="Shift+Enter">Shift+Enter</option>
                    <option v-show="framedStore.lineBreakKey !== 'Ctrl+Enter'" value="Ctrl+Enter">Ctrl+Enter</option>
                  </select>
                  <!-- 自定义下拉箭头 -->
                  <div
                    class="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none"
                  >
                    <IconChevronDown
                      size="16"
                      class="text-gray-500 transition-transform duration-200"
                      :class="{ 'rotate-180': isSendKeySelectFocused }"
                    />
                  </div>
                </div>
              </div>
              <div
                class="w-full flex flex-col md:flex-row justify-between items-start md:items-center md:gap-4 gap-2"
              >
                <span class="text-sm font-bold pl-1 md:pl-0 text-gray-500 md:text-themegrey">{{
                  $t("settings.lineBreakKey")
                }}</span>
                <div class="relative md:max-w-[15rem] w-full text-sm">
                  <select
                    @change="saveLineBreakKey"
                    v-model="selectedLineBreakKey"
                    @focus="isLineBreakKeySelectFocused = true"
                    @blur="isLineBreakKeySelectFocused = false"
                    class="w-full py-2 pl-3 pr-10 rounded-lg bg-secondary border border-gray-100 focus:border-themegreen focus:outline-none focus:ring-2 focus:ring-themegreen/20 appearance-none cursor-pointer transition-all"
                  >
                    <option v-show="framedStore.sendKey !== 'Shift+Enter'" value="Shift+Enter">Shift+Enter</option>
                    <option v-show="framedStore.sendKey !== 'Ctrl+Enter'" value="Ctrl+Enter">Ctrl+Enter</option>
                    <option v-show="framedStore.sendKey !== 'Enter'" value="Enter">Enter</option>
                  </select>
                  <!-- 自定义下拉箭头 -->
                  <div
                    class="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none"
                  >
                    <IconChevronDown
                      size="16"
                      class="text-gray-500 transition-transform duration-200"
                      :class="{ 'rotate-180': isLineBreakKeySelectFocused }"
                    />
                  </div>
                </div>
              </div>
            </div>
            <!-- 版本信息 -->
            <div
              class="w-full py-4 px-4 rounded-lg shadow flex flex-col md:gap-4 gap-6 border border-themegreyborder"
            >
              <div
                class="w-full flex flex-col md:flex-row justify-between items-start md:items-center md:gap-4 gap-2 py-1"
              >
                <span class="text-sm font-bold pl-1 md:pl-0 text-gray-500 md:text-themegrey">{{
                  $t("settings.currentV")
                }}</span>
                <a
                  href="/changelog"
                  target="_blank"
                  class="pl-1 md:pl-0 text-sm font-bold text-themegreen hover:underline hover:text-themegreenhover cursor-pointer"
                  >{{ appVersionLabel }}</a
                >
              </div>
              <div
                class="w-full flex flex-col md:flex-row justify-between items-start md:items-center md:gap-4 gap-2 py-1"
              >
                <span class="text-sm font-bold pl-1 md:pl-0 text-gray-500 md:text-themegrey">{{
                  $t("settings.termsText")
                }}</span>
                <span
                  class="pl-1 md:pl-0 text-sm text-themegreen flex flex-row items-center gap-2"
                >
                  <a
                    href="/terms"
                    target="_blank"
                    class="font-bold hover:underline hover:text-themegreenhover cursor-pointer"
                    >{{
                      $t("home.footer.terms", { default: "Terms of Service" })
                    }}</a
                  >
                  <span>&</span>
                  <a
                    href="/privacy"
                    target="_blank"
                    class="font-bold hover:underline hover:text-themegreenhover cursor-pointer"
                    >{{
                      $t("home.footer.privacy", { default: "Privacy Policy" })
                    }}</a
                  >
                </span>
              </div>
              <div
                class="w-full flex flex-col md:flex-row justify-between items-start md:items-center md:gap-4 gap-2 py-1"
              >
                <span class="text-sm font-bold pl-1 md:pl-0 text-gray-500 md:text-themegrey">{{
                  $t("settings.userSupport")
                }}</span>
                <a
                  href="javascript:void(0)"
                  @click="goToFeedback"
                  class="pl-1 md:pl-0 text-sm font-bold text-themegreen hover:underline hover:text-themegreenhover cursor-pointer"
                  >{{ $t("app.feedback", { default: "User Support" }) }}</a
                >
              </div>
            </div>
          </div>
        </div>
      </div>
    </transition>
  </teleport>
</template>
<script setup>
import { ref, defineProps, defineEmits } from "vue";
import { useI18n } from "vue-i18n";
import { IconClose, IconChevronDown } from "@/components/icons";
import { useFramedStore } from '@/stores/framedStores.js';

const appVersionLabel = `V${__APP_VERSION__}`;

const { t, locale } = useI18n();
const framedStore = useFramedStore();

const props = defineProps({
  isSettingsOn: {
    type: Boolean,
    default: false,
  },
});

const emit = defineEmits(["close"]);

const selectedLanguage = ref(locale.value || "zh");
const isLanguageSelectFocused = ref(false);
const languageSelectRef = ref(null);

const selectedSendKey = ref(framedStore.sendKey);
const isSendKeySelectFocused = ref(false);

const selectedLineBreakKey = ref(framedStore.lineBreakKey);
const isLineBreakKeySelectFocused = ref(false);

function close() {
  emit("close");
}

function goToFeedback() {
  window.open("https://commonapi.mxfast.com/static/feedback/?app=uugpt", "_blank");
}

function saveLanguage() {
  framedStore.language = selectedLanguage.value;
  locale.value = selectedLanguage.value;
}

function saveSendKey() {
  framedStore.sendKey = selectedSendKey.value;
}
function saveLineBreakKey() {
  framedStore.lineBreakKey = selectedLineBreakKey.value;
}
</script>

<style scoped>
/* 自定义 select 下拉菜单样式 */
select {
  /* 确保下拉菜单有圆角（某些浏览器支持） */
  border-radius: 0.5rem;
}

/* 改善 option 的样式 */
select option {
  padding: 0.5rem;
  border-radius: 0.25rem;
  background-color: white;
}

/* 选中状态的 option */
select option:checked {
  background-color: rgb(34 197 94 / 0.1); /* themegreen 的浅色版本 */
  color: inherit;
}

/* 悬停效果（某些浏览器支持） */
select option:hover {
  background-color: rgb(34 197 94 / 0.15);
}
</style>
