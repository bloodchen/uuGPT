<template>
  <teleport to="body">
    <transition name="modal-fade">
      <div
        v-if="modelValue"
        class="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
        @click="handleClose"
      >
        <div
          class="relative w-full max-w-md rounded-2xl shadow-2xl transform transition-all"
          :class="[
            isDark
              ? 'bg-gradient-to-br from-slate-800/95 to-slate-900/95 border border-white/10'
              : 'bg-white'
          ]"
          @click.stop
        >
          <button
            class="absolute top-4 right-4 p-2 rounded-full transition-colors duration-200"
            :class="[
              isDark
                ? 'hover:bg-white/10 text-white/60 hover:text-white/80'
                : 'hover:bg-gray-100 text-gray-400 hover:text-gray-600'
            ]"
            @click="handleClose"
          >
            <IconClose size="20" />
          </button>

          <div class="p-6 sm:p-8 space-y-6">
            <div>
              <h2
                class="text-xl sm:text-2xl font-bold mb-2"
                :class="isDark ? 'text-white' : 'text-gray-900'"
              >
                {{ t('pricing.upgradePlanTitle') }}
              </h2>
              <p class="text-sm sm:text-base text-white/70" v-if="details.planName && isDark">
                {{ details.planName }}
              </p>
              <p class="text-sm sm:text-base text-gray-600" v-else-if="details.planName">
                {{ details.planName }}
              </p>
            </div>

            <div
              class="space-y-3 text-sm sm:text-base leading-relaxed"
              :class="isDark ? 'text-white/80' : 'text-gray-600'"
            >
              <i18n-t :keypath="chargeLineKey" tag="p">
                <template #trialDays>
                  <span :class="highlightClass">{{ details.trialDays }}</span>
                </template>
                <template #amount>
                  <span :class="highlightClass">{{ details.chargeAmount }}</span>
                </template>
                <template #chargeDate>
                  <span :class="highlightClass">{{ formattedChargeDate }}</span>
                </template>
              </i18n-t>

              <template v-if="!details.hideCreditPreview">
                <i18n-t keypath="pricing.upgradeConvertLine" tag="p">
                  <template #convertedDays>
                    <span :class="highlightClass">{{ details.convertedDays }}</span>
                  </template>
                </i18n-t>

                <p
                  v-if="details.convertedDays > 0"
                  class="text-xs"
                  :class="isDark ? 'text-white/60' : 'text-gray-500'"
                >
                  {{ t('pricing.upgradeConvertNote') }}
                </p>

                <i18n-t v-if="details.trialDays > 0" keypath="pricing.upgradeTipsLine" tag="p">
                  <template #chargeDate>
                    <span :class="highlightClass">{{ formattedChargeDate }}</span>
                  </template>
                  <template #expireDate>
                    <span :class="highlightClass">{{ formattedExpireDate }}</span>
                  </template>
                  <template #convertedDays>
                    <span :class="highlightClass">{{ details.convertedDays }}</span>
                  </template>
                </i18n-t>
              </template>
            </div>

            <div class="flex flex-col sm:flex-row gap-3">
              <button
                class="flex-1 px-6 py-3 rounded-xl font-semibold text-sm sm:text-base transition-all duration-200 transform hover:scale-[1.02] active:scale-[0.98]"
                :class="[
                  isDark
                    ? 'bg-white/10 text-white/90 hover:bg-white/15 border border-white/20'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200 border border-gray-200'
                ]"
                @click="handleClose"
              >
                {{ t('pricing.upgradeCancelBtn') }}
              </button>

              <button
                class="flex-1 px-6 py-3 rounded-xl font-semibold text-sm sm:text-base transition-all duration-200 transform hover:scale-[1.02] active:scale-[0.98] inline-flex items-center justify-center gap-2"
                :class="[
                  isDark
                    ? 'bg-gradient-to-r from-emerald-500 to-teal-500 text-white hover:from-emerald-600 hover:to-teal-600 shadow-lg shadow-emerald-500/30'
                    : 'bg-gradient-to-r from-emerald-500 to-teal-500 text-white hover:from-emerald-600 hover:to-teal-600 shadow-lg shadow-emerald-500/20',
                  isLoadingUpgrade ? 'opacity-60 cursor-not-allowed hover:scale-100 active:scale-100' : ''
                ]"
                :disabled="isLoadingUpgrade"
                :aria-busy="isLoadingUpgrade"
                @click="handleConfirm"
              >
                <span>{{ t('pricing.upgradeConfirmBtn') }}</span>
                <IconLoading v-if="isLoadingUpgrade" size="20" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </transition>
  </teleport>
</template>

<script setup>
import { computed, ref } from 'vue';
import { useI18n } from 'vue-i18n';
import { IconClose, IconLoading } from '@/components/icons';
import { subscribePlan } from '@/manages/planManager';
import { toast } from '@manages/toast.js';
import { useUserSettingsStore } from '@/stores/userStores';
import { useUserStore } from '@/stores/userStores';
import { buildPricingPayUrl } from '@/utils/mxPlanUtils';
const userSettingsStore = useUserSettingsStore();
const lang = computed(() => userSettingsStore.language);
const props = defineProps({
  modelValue: {
    type: Boolean,
    required: true,
  },
  isDark: {
    type: Boolean,
    default: false,
  },
  upgradeInfo: {
    type: Object,
    default: () => ({}),
  },
});

const emit = defineEmits(['update:modelValue']);
const { t, d } = useI18n();
const userStore = useUserStore();

// 每天的秒数，用于默认值计算
const DAY_SECONDS = 86400;
// 默认字段，升级信息缺少时使用
const defaultUpgradeInfo = {
  trialDays: 0,
  chargeAmount: '',
  chargeDate: userStore.userNextPayTime,
  convertedDays: 0,
  expireDate: userStore.userPlanEndtime,
  planName: '',
  hideCreditPreview: false,
};

const details = computed(() => ({
  ...defaultUpgradeInfo,
  ...props.upgradeInfo,
}));

// 格式化扣款日和到期日
const formattedChargeDate = computed(() => formatDate(details.value.chargeDate));
const formattedExpireDate = computed(() => formatDate(details.value.expireDate));
const chargeLineKey = computed(() =>
  details.value.trialDays && details.value.trialDays > 0
    ? 'pricing.upgradeChargeLine'
    : 'pricing.upgradeChargeLineNoTrial'
);
const highlightClass = computed(() =>
  props.isDark ? 'text-emerald-200 font-semibold' : 'text-emerald-700 font-semibold'
);

const isLoadingUpgrade = ref(false);

// 非加载状态才能关闭弹窗
const handleClose = () => {
  if (isLoadingUpgrade.value) return;
  emit('update:modelValue', false);
};

// 调用真实的订阅 API
const handleConfirm = async () => {
  if (isLoadingUpgrade.value) return;
  if (!details.value.planId) {
    toast.error(t('pricing.missingPlanId') || 'Missing plan ID');
    return;
  }
  isLoadingUpgrade.value = true;
  try {
    const origin = typeof window !== 'undefined' ? window.location.origin : '';
    const mx = userStore.userMxPlan || '';
    const successUrl = buildPricingPayUrl(origin, 0, mx);
    const cancelUrl = buildPricingPayUrl(origin, 1, mx);
    // subscribePlan 函数内部会直接跳转到支付页面
    await subscribePlan(details.value.planId, successUrl, cancelUrl, lang.value || 'en');
  } catch (error) {
    toast.error(error.message || t('pricing.subscribeError') || 'Failed to create payment URL');
    isLoadingUpgrade.value = false;
  }
  // 注意：如果成功，subscribePlan 会直接跳转，所以不会执行到这里
};

// 共享日期格式化函数，优先使用 i18n
function formatDate(timestamp) {
  try {
    const tsNumber = Number(timestamp);
    if (!Number.isFinite(tsNumber)) return '';
    const date = new Date(tsNumber * 1000);
    if (Number.isNaN(date.getTime())) return '';
    const localized = d ? d(date, { dateStyle: 'long' }) : date.toLocaleDateString();
    return localized || date.toLocaleDateString();
  } catch {
    return '';
  }
}
</script>

<style scoped>
.modal-fade-enter-active,
.modal-fade-leave-active {
  transition: opacity 0.3s ease;
}

.modal-fade-enter-from,
.modal-fade-leave-to {
  opacity: 0;
}

.modal-fade-enter-active > div,
.modal-fade-leave-active > div {
  transition: transform 0.3s ease, opacity 0.3s ease;
}

.modal-fade-enter-from > div,
.modal-fade-leave-to > div {
  transform: scale(0.95);
  opacity: 0;
}
</style>

