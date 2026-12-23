import { computed } from 'vue';
import { useI18n } from 'vue-i18n';
import { useUserStore } from '@/stores/userStores';
import { showMaxthonPlanBranding } from '@/utils/mxPlanUtils';

export function useMxPlanDisplay() {
  const userStore = useUserStore();
  const { t } = useI18n();

  const showMaxthonBranding = computed(() =>
    showMaxthonPlanBranding(userStore.userPlanMode, userStore.userMxPlan)
  );

  const mxPlanDisplayName = computed(() => {
    if (!showMaxthonBranding.value) return '';
    const mx = (userStore.userMxPlan || '').toLowerCase();
    if (mx === 'mplus') return t('pricing.maxthonMediaPlus');
    if (mx === 'mpro') return t('pricing.maxthonPro');
    return '';
  });

  return { showMaxthonBranding, mxPlanDisplayName };
}
