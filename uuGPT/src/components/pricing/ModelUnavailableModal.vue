<template>
  <teleport to="body">
    <transition name="modal-fade">
      <div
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
                {{ t('pricing.modelUnavailableTitle') }}
              </h2>
            </div>

            <div
              class="space-y-3 text-sm sm:text-base leading-relaxed"
              :class="isDark ? 'text-white/80' : 'text-gray-600'"
            >
              <p>
                {{ t('pricing.modelUnavailableMessage') }}
              </p>

              <p
                class="text-xs leading-relaxed"
                :class="isDark ? 'text-white/60' : 'text-gray-500'"
              >
                {{ t('pricing.modelUnavailableNote') }}
              </p>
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
                {{ t('pricing.modelUnavailableCancelBtn') }}
              </button>

              <button
                class="flex-1 px-6 py-3 rounded-xl font-semibold text-sm sm:text-base transition-all duration-200 transform hover:scale-[1.02] active:scale-[0.98]"
                :class="[
                  isDark
                    ? 'bg-gradient-to-r from-emerald-500 to-teal-500 text-white hover:from-emerald-600 hover:to-teal-600 shadow-lg shadow-emerald-500/30'
                    : 'bg-gradient-to-r from-emerald-500 to-teal-500 text-white hover:from-emerald-600 hover:to-teal-600 shadow-lg shadow-emerald-500/20'
                ]"
                @click="handleUpgrade"
              >
                {{ t('pricing.modelUnavailableUpgradeBtn') }}
              </button>
            </div>
          </div>
        </div>
      </div>
    </transition>
  </teleport>
</template>

<script setup>
import { useI18n } from 'vue-i18n';
import { useRouter } from 'vue-router';
import { IconClose } from '@/components/icons';

const props = defineProps({
  isDark: {
    type: Boolean,
    default: false,
  },
});

const emit = defineEmits(['close']);
const { t } = useI18n();
const router = useRouter();

const handleClose = () => {
  emit('close');
};

const handleUpgrade = () => {
  emit('close');
  router.push('/pricing');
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

