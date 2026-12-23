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
              : 'bg-white border border-gray-200',
          ]"
          @click.stop
        >
          <button
            class="absolute top-4 right-4 p-2 rounded-full transition-colors duration-200"
            :class="[
              isDark
                ? 'hover:bg-white/10 text-white/60 hover:text-white/80'
                : 'hover:bg-gray-100 text-gray-400 hover:text-gray-600',
            ]"
            type="button"
            @click="handleClose"
          >
            <IconClose size="20" />
          </button>

          <div class="p-6 sm:p-8 space-y-5">
            <h2
              class="text-xl sm:text-2xl font-bold pr-8"
              :class="isDark ? 'text-white' : 'text-gray-900'"
            >
              {{ t('pricing.mxCancelBlockedTitle') }}
            </h2>
            <p
              class="text-sm sm:text-base leading-relaxed"
              :class="isDark ? 'text-white/80' : 'text-gray-600'"
            >
              {{ bodyText }}
            </p>
            <div class="flex flex-col sm:flex-row gap-3">
              <a
                :href="vipUrl"
                target="_blank"
                rel="noopener noreferrer"
                class="flex-1 px-6 py-3 rounded-xl font-semibold text-sm sm:text-base text-center transition-all duration-200 inline-flex items-center justify-center gap-2"
                :class="[
                  isDark
                    ? 'bg-gradient-to-r from-emerald-500 to-teal-500 text-white hover:from-emerald-600 hover:to-teal-600 shadow-lg shadow-emerald-500/30'
                    : 'bg-gradient-to-r from-emerald-500 to-teal-500 text-white hover:from-emerald-600 hover:to-teal-600 shadow-lg shadow-emerald-500/20',
                ]"
              >
                {{ t('pricing.mxManageSubscriptionCta') }}
              </a>
              <button
                type="button"
                class="flex-1 px-6 py-3 rounded-xl font-semibold text-sm sm:text-base transition-colors"
                :class="[
                  isDark
                    ? 'bg-white/10 text-white/90 hover:bg-white/15 border border-white/20'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200 border border-gray-200',
                ]"
                @click="handleClose"
              >
                {{ t('pricing.close') }}
              </button>
            </div>
          </div>
        </div>
      </div>
    </transition>
  </teleport>
</template>

<script setup>
import { computed } from 'vue';
import { useI18n } from 'vue-i18n';
import { IconClose } from '@/components/icons';
import { maxthonVipManageUrl } from '@/utils/mxPlanUtils';

const props = defineProps({
  modelValue: { type: Boolean, required: true },
  isDark: { type: Boolean, default: false },
  /** 'mplus' | 'mpro' */
  mxPlan: { type: String, default: '' },
});

const emit = defineEmits(['update:modelValue']);
const { t, locale } = useI18n();

const vipUrl = computed(() => maxthonVipManageUrl(locale.value));

const bodyText = computed(() => {
  const k = (props.mxPlan || '').toLowerCase();
  if (k === 'mpro') return t('pricing.mxCancelBlockedBodyMpro');
  return t('pricing.mxCancelBlockedBodyMplus');
});

function handleClose() {
  emit('update:modelValue', false);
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
</style>
