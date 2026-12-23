<template>
  <teleport to="body">
    <transition name="fade">
      <div
        class="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm w-screen flex items-end md:items-center justify-center"
        :style="{ height: '100dvh' }"
        @click="emit('close')"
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
              @click="emit('close')"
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
          <!-- 用户信息 -->
          <div class="w-full py-3 px-4 rounded-lg shadow flex flex-col items-start  md:flex-row md:justify-between md:items-center gap-1 md:gap-4 border border-themegreyborder">
            <div class="flex flex-row items-start gap-2">
              <div class="w-10 h-10 overflow-hidden flex-shrink-0">
                  <UserAvatar :avatar-url="userStore.userAvatar" :email="userStore.userEmail" />
              </div>
              <div class="flex flex-col">
                <span class="flex flex-row items-center gap-2">
                  <span class="text-sm font-bold break-all">{{ userStore.userEmail }}</span>
                  <IconBasicPlan v-if="userStore.userPlanMode === 'basic'" size="16" class="w-4 h-4 mt-0.5 flex-shrink-0" />
                  <IconProPlan v-if="userStore.userPlanMode === 'pro'" size="16" class="w-4 h-4 mt-0.5 flex-shrink-0" />
                </span>
                <span class="text-xs text-gray-500 mt-1 hover:underline hover:text-themegreenhover cursor-pointer" @click="goToPlan()">
                  {{ settingsPlanSubtitle }}
                  <span>{{ formatPlanEndTime(userStore.userPlanEndtime) }}</span>
                </span>
              </div>
            </div>
            <div @click="goToPlan()" v-if="userStore.userPlanMode !== 'free'" class="pl-12 md:pl-0 flex flex-col items-start md:items-end gap-2 flex-shrink-0">
              <span class="flex flex-row items-start gap-1">
                <span v-if="userStore.userSubStatus === 'cancelled'
                " class="text-xs text-gray-400">
                {{ $t('app.canceledPlan') }}
                </span>
                <span v-else-if="userStore.userSubStatus === 'paid'" class="text-xs text-themegreen">
                  {{ $t('app.activePlan') }}
                </span>
              </span>
            </div>
          </div>

          <!-- 使用量信息 -->
          <div class="w-full py-4 px-4 rounded-lg shadow flex flex-col gap-4 border border-themegreyborder">
            <div class="flex items-center justify-between gap-4">
              <div class="flex flex-col pl-1 md:pl-0">
                <span class="text-sm font-bold text-gray-700">{{ $t('settings.tokenUsageTitle') }}</span>
                <span class="text-xs text-gray-400">{{ $t('settings.tokenUsageSubtitle') }}</span>
              </div>
            </div>

            <div v-if="tokenUsageStats.length" class="flex flex-col gap-4">
              <div
                v-for="item in tokenUsageStats"
                :key="item.tier"
                class="flex flex-col gap-3 bg-white"
              >
                <div class="flex items-start gap-3">
                  <div
                    class="relative w-12 h-12 flex-shrink-0"
                    v-tippy="{
                      content: formatTokenTooltip(item),
                      placement: 'top'
                    }"
                  >
                    <span
                      class="absolute inset-0 rounded-full"
                      :style="getTierCircleStyle(item)"
                    ></span>
                    <span class="absolute inset-[4px] rounded-full bg-white border border-gray-100"></span>
                    <span class="relative flex items-center justify-center h-full text-[0.75rem] font-semibold text-gray-700">
                      {{ Math.round(item.percent) }}%
                    </span>
                  </div>
                  <div class="flex flex-col flex-1">
                    <div class="flex items-center gap-3 flex-wrap">
                      <span class="text-sm font-semibold text-gray-700">{{ item.label }}</span>
                      <span class="text-xs font-mono text-gray-500">
                        {{ item.remainingFormatted }} / {{ item.totalFormatted }}
                      </span>
                    </div>


                    <!-- 包含模型 -->
                    <div v-if="item.modelNames?.length" class="flex flex-col gap-2">
                      <button
                        type="button"
                        class="inline-flex items-center py-1 gap-1 text-[0.75rem] uppercase tracking-wide text-gray-400"
                        @click="toggleTierModels(item.tier)"
                      >
                        {{ $t('settings.tokenUsageModelsLabel') }}
                        <IconChevronDown
                        size="12"
                        class="transition-transform duration-200"
                        :class="expandedTiers[item.tier] ? 'rotate-180' : ''"
                      />
                      </button>
                      <transition name="fade">
                        <div
                          v-show="expandedTiers[item.tier]"
                          class="flex flex-wrap gap-2"
                        >
                           <span
                             v-for="model in item.modelNames"
                             class="inline-flex items-center gap-1 px-2 py-1 rounded-full border border-gray-100 bg-gray-50 text-xs text-gray-600"
                           >
                             <span class="font-semibold text-gray-700">{{ model }}</span>
                           </span>
                        </div>
                      </transition>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <p v-else class="text-xs text-gray-400">
              {{ $t('settings.tokenUsageUnavailable') }}
            </p>
          </div>


          <!-- 语言选择 -->
            <div
              class="w-full py-5 md:py-3 px-4 rounded-lg shadow flex flex-col md:flex-row justify-between items-start md:items-center md:gap-4 gap-2 border border-themegreyborder"
            >
              <span class="text-sm font-bold pl-1 md:pl-0 text-gray-500 md:text-themegrey">{{
                $t("settings.language")
              }}</span>
              <!-- 自定义样式的 select 容器 -->
              <div class="relative md:max-w-[15rem] w-full text-sm">
                <select
                  ref="languageSelectRef"
                  v-model="selectedLanguage"
                  @change="handleLanguageChange"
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
          <!-- 默认模型设置 -->
          <!-- <div class="w-full py-5 md:py-3 px-4 rounded-lg shadow flex flex-col md:flex-row justify-between items-start md:items-center md:gap-4 gap-2 border border-themegreyborder">
            <span class="text-sm font-bold pl-1 md:pl-0 text-gray-500 md:text-themegrey">{{
              $t("settings.defaultModel")
            }}</span>
            <div class="relative md:max-w-[15rem] w-full text-sm">
              <select
              v-model="selectedDefaultModel"
              @change="handleDefaultModelChange"
                @focus="isDefaultModelSelectFocused = true"
                @blur="isDefaultModelSelectFocused = false"
                class="w-full py-2 pl-3 pr-10 rounded-lg bg-secondary border border-gray-100 focus:border-themegreen focus:outline-none focus:ring-2 focus:ring-themegreen/20 appearance-none cursor-pointer transition-all"
              >
                <option 
                  v-for="model in chatStore.aiModelList" 
                  :key="model.model" 
                  :value="model.model"
                  :style="{ opacity: isModelAvailable(model.type) ? 1 : 0.6 }"
                >
                  {{ model.modelName }} {{ !isModelAvailable(model.type) ? '⛔ ' : '' }}
                </option>
              </select>
              
              <div
                class="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none"
              >
                <IconChevronDown
                  size="16"
                  class="text-gray-500 transition-transform duration-200"
                  :class="{ 'rotate-180': isDefaultModelSelectFocused }"
                />
              </div>
            </div>
          </div> -->
            <!-- 按键设置 -->
            <div
              class="w-full py-5 px-4 rounded-lg shadow flex flex-col md:gap-4 gap-6 border border-themegreyborder"
            >
              <!-- 发送键设置 -->
              <div
                class="w-full flex flex-col md:flex-row justify-between items-start md:items-center md:gap-4 gap-2"
              >
                <span class="text-sm font-bold pl-1 md:pl-0 text-gray-500 md:text-themegrey">{{
                  $t("settings.sendKey")
                }}</span>
                <div class="relative md:max-w-[15rem] w-full text-sm">
                  <select
                    v-model="selectedSendKey"
                    @change="handleSendKeyChange"
                    @focus="isSendKeySelectFocused = true"
                    @blur="isSendKeySelectFocused = false"
                    class="w-full py-2 pl-3 pr-10 rounded-lg bg-secondary border border-gray-100 focus:border-themegreen focus:outline-none focus:ring-2 focus:ring-themegreen/20 appearance-none cursor-pointer transition-all"
                  >
                    <option v-show="userSettingsStore.lineBreakKey !== 'Enter'" value="Enter">Enter</option>
                    <option v-show="userSettingsStore.lineBreakKey !== 'Shift+Enter'" value="Shift+Enter">Shift+Enter</option>
                    <option v-show="userSettingsStore.lineBreakKey !== 'Ctrl+Enter'" value="Ctrl+Enter">Ctrl+Enter</option>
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
              <!-- 换行键设置 -->
              <div
                class="w-full flex flex-col md:flex-row justify-between items-start md:items-center md:gap-4 gap-2"
              >
                <span class="text-sm font-bold pl-1 md:pl-0 text-gray-500 md:text-themegrey">{{
                  $t("settings.lineBreakKey")
                }}</span>
                <div class="relative md:max-w-[15rem] w-full text-sm">
                  <select
                    v-model="selectedLineBreakKey"
                    @change="handleLineBreakKeyChange"
                    @focus="isLineBreakKeySelectFocused = true"
                    @blur="isLineBreakKeySelectFocused = false"
                    class="w-full py-2 pl-3 pr-10 rounded-lg bg-secondary border border-gray-100 focus:border-themegreen focus:outline-none focus:ring-2 focus:ring-themegreen/20 appearance-none cursor-pointer transition-all"
                  >
                    <option v-show="userSettingsStore.sendKey !== 'Shift+Enter'" value="Shift+Enter">Shift+Enter</option>
                    <option v-show="userSettingsStore.sendKey !== 'Ctrl+Enter'" value="Ctrl+Enter">Ctrl+Enter</option>
                    <option v-show="userSettingsStore.sendKey !== 'Enter'" value="Enter">Enter</option>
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
              <!-- 标准字号设置 -->
              <div
                class="w-full flex flex-col md:flex-row justify-between items-start md:items-center md:gap-4 gap-2"
              >
                <span class="text-sm font-bold pl-1 md:pl-0 text-gray-500 md:text-themegrey">{{
                  $t("settings.standardFontSize")
                }}</span>
                <div class="relative md:max-w-[15rem] w-full text-sm">
                  <select
                  v-model="selectedStandardFontSize"
                  @change="handleStandardFontSizeChange"
                    @focus="isStandardFontSizeSelectFocused = true"
                    @blur="isStandardFontSizeSelectFocused = false"
                    class="w-full py-2 pl-3 pr-10 rounded-lg bg-secondary border border-gray-100 focus:border-themegreen focus:outline-none focus:ring-2 focus:ring-themegreen/20 appearance-none cursor-pointer transition-all"
                  >
                    <option value="12" :selected="userSettingsStore.defaultFontSize === '12'">12 px {{ $t("settings.smallestFontSize") }}</option>
                  <option value="14" :selected="userSettingsStore.defaultFontSize === '14'">14 px {{ $t("settings.smallFontSize") }}</option>
                    <option value="16" :selected="userSettingsStore.defaultFontSize === '16'">16 px {{ $t("settings.defaultFontSize") }}</option>
                    <option value="18" :selected="userSettingsStore.defaultFontSize === '18'">18 px {{ $t("settings.mediumFontSize") }}</option>
                    <option value="20" :selected="userSettingsStore.defaultFontSize === '20'">20 px {{ $t("settings.largeFontSize") }}</option>
                    <option value="22" :selected="userSettingsStore.defaultFontSize === '22'">22 px {{ $t("settings.largerFontSize") }}</option>
                    <option value="24" :selected="userSettingsStore.defaultFontSize === '24'">24 px {{ $t("settings.largestFontSize") }}</option>
                  </select>
                  <!-- 自定义下拉箭头 -->
                  <div
                    class="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none"
                  >
                    <IconChevronDown
                      size="16"
                      class="text-gray-500 transition-transform duration-200"
                      :class="{ 'rotate-180': isStandardFontSizeSelectFocused }"
                    />
                  </div>
                </div>
              </div>
            </div>
            <!-- 版本信息 -->
            <div
              class="w-full py-4 px-4 rounded-lg shadow flex flex-col gap-4 border border-themegreyborder"
            >
              <div
                class="w-full flex md:flex-row flex-col justify-between items-start md:items-center md:gap-4 gap-2 py-1"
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
                class="w-full flex md:flex-row flex-col justify-between items-start md:items-center md:gap-4 gap-2 py-1"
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
                class="w-full flex md:flex-row flex-col justify-between items-start md:items-center md:gap-4 gap-2 py-1"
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
    <!-- 模型不可用弹窗 -->
    <ModelUnavailableModal v-if="showModelNotAvailable" @close="showModelNotAvailable = false" />
  </teleport>
</template>
<script setup>
import { ref, defineEmits, computed, onMounted } from "vue";
import { useRouter } from "vue-router";
import { useI18n } from "vue-i18n";
import { IconClose, IconChevronDown, IconBasicPlan, IconProPlan } from "@/components/icons";
import UserAvatar from "@/components/common/UserAvatar.vue";
import ModelUnavailableModal from "@/components/pricing/ModelUnavailableModal.vue";
import { useChatStore } from "@/stores/chatStores";
import { useUserStore } from "@/stores/userStores";
import { useUserSettingsStore } from "@/stores/userStores";
import { updateUserSettings } from "@/manages/userManager";
import { useGlobalParamentStore } from "@/stores/globalParamentStores";
import { useMxPlanDisplay } from "@/composables/useMxPlanDisplay";
import { showMaxthonPlanBranding, maxthonVipManageUrl } from "@/utils/mxPlanUtils";

const appVersionLabel = `V${__APP_VERSION__}`;

const { t, locale } = useI18n();
const router = useRouter();
const userStore = useUserStore();
const userSettingsStore = useUserSettingsStore();
const chatStore = useChatStore()
const globalParamentStore = useGlobalParamentStore();
const { mxPlanDisplayName } = useMxPlanDisplay();
const settingsPlanSubtitle = computed(() => {
  const mx = mxPlanDisplayName.value;
  if (mx) return mx;
  const m = userStore.userPlanMode;
  return m === "pro"
    ? t("pricing.proPlanName")
    : m === "basic"
      ? t("pricing.basicPlanName")
      : t("pricing.freePlanName");
});
const emit = defineEmits(["close"]);


// 用户头像
const userAvatar = ref('https://lh3.googleusercontent.com/a/ACg8ocKTpnI1dZZcistIJ-dVDZVOles6S6L0D4CH6bvboCTm7VX7=s96-c')

// 订阅类型
const userSubMode = ref(userStore.userSubMode)

const userPlanMode = ref(userStore.userPlanMode)
// freeToken
const used_FreeTokens = ref(userStore.used_FreeTokens)
// normalToken
const used_NormalTokens = ref(userStore.used_NormalTokens)
// expensiveToken
const used_ExpensiveTokens = ref(userStore.used_ExpensiveTokens)
// 会员时长
const userPlanEndtime = ref(userStore.userPlanEndtime)
// 按套餐token限制数据
// {did: 20, cheapTokens: 400000, normalTokens: 0, expensiveTokens: 0, calls: 100}
// 使用 computed 保持响应式，当 limitInfo 或 userPlanMode 变化时自动更新
const tokenLimitData = computed(() => {
  const planMode = userStore.userPlanMode;
  // 处理可能的 planMode 值，如 'uugpt_free', 'uugpt_basic', 'uugpt_pro' 等
  let planKey = planMode?.toLowerCase() || 'free';
  // 如果包含 'free'，使用 'free'
  if (planKey.includes('free')) {
    planKey = 'free';
  } else if (planKey.includes('basic')) {
    planKey = 'basic';
  } else if (planKey.includes('pro')) {
    planKey = 'pro';
  }
  // limitInfo 是 ref，需要使用 .value 访问
  return chatStore.limitInfo[planKey] ?? null;
})

const tierColorStops = {
  cheap: ["#34d399", "#0d9488"],
  normal: ["#38bdf8", "#2563eb"],
  expensive: ["#fbbf24", "#f97316"],
}

const selectedLanguage = ref(locale.value || "zh");
const isLanguageSelectFocused = ref(false);
const languageSelectRef = ref(null);


const keys = ["Enter", "Shift+Enter", "Ctrl+Enter"];
const selectedSendKey = ref(userSettingsStore.sendKey);
const selectedLineBreakKey = ref(userSettingsStore.lineBreakKey);
const isSendKeySelectFocused = ref(false);
const isLineBreakKeySelectFocused = ref(false);
// const isDefaultModelSelectFocused = ref(false);
const isStandardFontSizeSelectFocused = ref(false);
const selectedStandardFontSize = ref(userSettingsStore.defaultFontSize || '16');
// const selectedDefaultModel = ref(userSettingsStore.defaultModel || chatStore.default_chat_model);
// const showModelNotAvailable = ref(false);
const tokenUsageStats = computed(() => {
  // 从 tokenLimitData 获取数据，格式为 {cheapTokens: 400000, normalTokens: 0, expensiveTokens: 0, ...}
  const limitData = tokenLimitData.value;
  
  if (!limitData || typeof limitData !== "object") {
    return [];
  }

  // 定义 tier 映射关系（保持顺序稳定）
  const tierMap = [
    { tier: "cheap", tokensKey: "cheapTokens" },
    { tier: "normal", tokensKey: "normalTokens" },
    { tier: "expensive", tokensKey: "expensiveTokens" },
  ];
  
  // 转换为数组格式，过滤掉总额度（limit）为 0 或无效的 tier
  // 注意：这里过滤的是 limit（总额度），不是 used（已使用）
  return tierMap
    .filter(({ tokensKey }) => {
      const totalLimit = limitData[tokensKey]; // 总额度
      return typeof totalLimit === "number" && totalLimit > 0;
    })
    .map(({ tier, tokensKey }) => {
      const total = limitData[tokensKey] ?? 0;
      const used = getUsedTokensByTier(tier) ?? 0;
      const remaining = Math.max(total - used, 0);
      const models = [...chatStore.aiModelList.filter(m => m.type === tier)];
      const modelNames = models.map(m => m.modelName);
      return {
        tier,
        label: tierLabel(tier),
        total,
        used,
        modelNames : modelNames,
        remaining,
        totalFormatted: formatNumber(total),
        usedFormatted: formatNumber(used),
        remainingFormatted: formatNumber(remaining),
        percent: total > 0 ? Math.min((used / total) * 100, 100) : 0,
      };
    });
});

function goToPlan() {
  if (showMaxthonPlanBranding(userStore.userPlanMode, userStore.userMxPlan)) {
    window.open(maxthonVipManageUrl(locale.value), "_blank");
    return;
  }
  const route = router.resolve("/pricing");
  window.open(route.href, "_blank");
}

function handleSendKeyChange(event) {
  userSettingsStore.sendKey = event.target.value;
  updateUserSettings();
}

function handleLineBreakKeyChange(event) {
  userSettingsStore.lineBreakKey = event.target.value;
  updateUserSettings();
}

function handleLanguageChange(event) {
  userSettingsStore.language = event.target.value;
  locale.value = event.target.value;
  updateUserSettings();
}


const tierModelsMap = computed(() => {
  try {
    // 确保安全访问，避免在组件卸载时访问 null
    if (!chatStore?.aiModelList) {
      return {
        cheap: [],
        normal: [],
        expensive: [],
      };
    }
    
    const list = Array.isArray(chatStore.aiModelList) ? chatStore.aiModelList : [];
    const map = {
      cheap: [],
      normal: [],
      expensive: [],
    };
    
    list.forEach((provider) => {
      if (!provider || !Array.isArray(provider.models)) return;
      
      provider.models.forEach((model) => {
        if (!model || !model.type) return;
        if (!['cheap', 'normal', 'expensive'].includes(model.type)) return;
        
        map[model.type].push({
          id: `${provider.ai}-${model.model}`,
          ai: provider.ainame,
          model: model.model,
          name: model.name,
        });
      });
    });
    
    return map;
  } catch (error) {
    // 如果发生任何错误（如组件卸载时），返回空对象
    // tierModelsMap computed error
    return {
      cheap: [],
      normal: [],
      expensive: [],
    };
  }
});

const expandedTiers = ref({
  cheap: false,
  normal: false,
  expensive: false,
});

function goToFeedback() {
  window.open("https://commonapi.mxfast.com/static/feedback/?app=uugpt", "_blank");
}

function formatPlanEndTime(endtime) {
  if (!endtime) return '';
  const date = new Date(endtime * 1000);
  return date.toLocaleDateString(locale.value, {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });
}


function getUsedTokensByTier(tier) {
  if (tier === "normal") {
    return used_NormalTokens.value;
  }
  if (tier === "expensive") {
    return used_ExpensiveTokens.value;
  }
  return used_FreeTokens.value;
}

function tierLabel(tier) {
  const labelMap = {
    cheap: t("app.modelTier.lite"),
    normal: t("app.modelTier.balanced"),
    expensive: t("app.modelTier.elite"),
  };
  return labelMap[tier] || tier;
}

function formatNumber(value) {
  const safeValue = Number.isFinite(value) ? value : 0;
  return safeValue.toLocaleString(locale.value || "en-US");
}

function getTierCircleStyle(item) {
  const [start, end] = tierColorStops[item.tier] || ["#34d399", "#0ea5e9"];
  const percent = Math.min(Math.max(item.percent, 0), 100);
  return {
    background: `conic-gradient(${start} 0deg, ${end} ${percent * 3.6}deg, #e5e7eb ${percent * 3.6}deg 360deg)`,
  };
}

function formatTokenTooltip(item) {
  return `${Math.round(item.percent)}% · ${t('settings.tokenUsageUsed', { value: item.usedFormatted })}`;
}

function toggleTierModels(tier) {
  expandedTiers.value[tier] = !expandedTiers.value[tier];
}

function handleStandardFontSizeChange(event) {
  console.log(event.target.value);
  userSettingsStore.defaultFontSize = event.target.value;
  //更改body的font-size
  // document.body.style.fontSize = userSettingsStore.defaultFontSize + 'px';
  document.documentElement.style.fontSize = event.target.value + 'px';
  updateUserSettings();
}

function findModelType(model) {
  const modelInfo = chatStore.aiModelList.find(m => m.model === model);
  if(modelInfo){
    return modelInfo.type;
  }
  else{
    return 'unknown';
  }
}

function isModelAvailable(type) {
  if (type === 'cheap') {
    return chatStore.leftCheapTokens > 0;
  }
  if (type === 'normal') {
    return chatStore.leftNormalTokens > 0;
  }
  if (type === 'expensive') {
    return chatStore.leftExpensiveTokens > 0;
  }
  return false;
}

// function handleDefaultModelChange(event) {
//   const selectedModel = event.target.value;
//   const modelType = findModelType(selectedModel);
  
//   // 检查选中的模型是否可用
//   if (!isModelAvailable(modelType)) {
//     // 恢复之前的值
//     selectedDefaultModel.value = userSettingsStore.defaultModel || chatStore.default_chat_model;
//     // 显示弹窗提示
//     showModelNotAvailable.value = true;
//     return;
//   }
  
//   userSettingsStore.defaultModel = selectedModel;
//   chatStore.default_chat_model = selectedModel;
//   if(globalParamentStore.isNewchat){
//     chatStore.current_chat_model = selectedModel;
//   }
//   updateUserSettings();
// }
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
