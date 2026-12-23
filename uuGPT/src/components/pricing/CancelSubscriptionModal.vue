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
          <!-- 关闭按钮 -->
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

          <!-- 内容区域 -->
          <div class="p-6 sm:p-8">
            <!-- 标题 -->
            <h2
              class="text-xl sm:text-2xl font-bold mb-4 pr-8"
              :class="isDark ? 'text-white' : 'text-gray-900'"
            >
              {{ $t('pricing.cancelPlanConfirmTitle') }}
            </h2>

            <!-- 说明文字 -->
            <div
              class="space-y-3 mb-6 text-sm sm:text-base leading-relaxed"
              :class="isDark ? 'text-white/80' : 'text-gray-600'"
            >
              <i18n-t keypath="pricing.cancelPlanNotice" tag="p">
                <template #date>
                  <span
                    class="font-semibold"
                    :class="isDark ? 'text-emerald-300' : 'text-emerald-600'"
                  >
                    {{ formattedEndDate }}
                  </span>
                </template>
              </i18n-t>
            </div>

            <!-- 按钮组 -->
            <div class="flex flex-col sm:flex-row gap-3">
              <!-- 保持订阅按钮（主要） -->
              <button
                class="flex-1 px-6 py-3 rounded-xl font-semibold text-sm sm:text-base transition-all duration-200 transform hover:scale-[1.02] active:scale-[0.98]"
                :class="[
                  isDark
                    ? 'bg-gradient-to-r from-emerald-500 to-teal-500 text-white hover:from-emerald-600 hover:to-teal-600 shadow-lg shadow-emerald-500/30'
                    : 'bg-gradient-to-r from-emerald-500 to-teal-500 text-white hover:from-emerald-600 hover:to-teal-600 shadow-lg shadow-emerald-500/20'
                ]"
                @click="handleClose"
              >
                {{ $t('pricing.cancelPlanCancelBtn') }}
              </button>

              <!-- 确认取消按钮（次要） -->
              <button
                class="flex-1 px-6 py-3 rounded-xl font-semibold text-sm sm:text-base transition-all duration-200 transform hover:scale-[1.02] active:scale-[0.98] inline-flex items-center justify-center gap-2"
                :class="[
                  isDark
                    ? 'bg-white/10 text-white/90 hover:bg-white/15 border border-white/20'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200 border border-gray-200',
                  isLoadingCancelPlan ? 'opacity-60 cursor-not-allowed hover:scale-100 active:scale-100' : ''
                ]"
                :disabled="isLoadingCancelPlan"
                :aria-busy="isLoadingCancelPlan"
                @click="handleConfirm"
              >
                <span>{{ $t('pricing.cancelPlanConfirmBtn') }}</span>
                <IconLoading v-if="isLoadingCancelPlan" size="20" />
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
import { cancel } from '@/manages/planManager';
import { useUserStore } from '@/stores/userStores';
import { toast } from '@manages/toast.js';
const userStore = useUserStore();
const props = defineProps({
  modelValue: {
    type: Boolean,
    required: true,
  },
  isDark: {
    type: Boolean,
    default: false,
  },
});

const emit = defineEmits(['update:modelValue']);
const { d } = useI18n();


// 格式化结束日期
const formattedEndDate = computed(() => {
  try {
    const timestamp = Number(userStore.userPlanEndtime);
    if (!Number.isFinite(timestamp)) {
      return '';
    }
    const date = new Date(timestamp * 1000);
    if (Number.isNaN(date.getTime())) {
      return '';
    }
    const formatted = d(date, { dateStyle: 'long' });
    return formatted || date.toLocaleDateString();
  } catch (error) {
    const fallbackDate = new Date(Number(userStore.userPlanEndtime) * 1000);
    return Number.isNaN(fallbackDate.getTime()) ? '' : fallbackDate.toLocaleDateString();
  }
});

const isLoadingCancelPlan = ref(false);

const handleClose = () => {
  emit('update:modelValue', false);
};

const handleConfirm = async () => {
  if (isLoadingCancelPlan.value) return;
  isLoadingCancelPlan.value = true;
  try {
    await cancel();
    handleClose();
  } catch (error) {
    toast.error(t('pricing.cancelPlanFailed', { default: 'Failed to cancel subscription' }));
  } finally {
    // 无论成功或失败，都要重置loading状态
    isLoadingCancelPlan.value = false;
  }
};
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

