<template>
  <div class="min-h-screen bg-slate-50 text-slate-900 py-10 px-4">
    <div class="max-w-lg mx-auto bg-white rounded-xl border border-slate-200 shadow-sm p-6 space-y-6">
      <h1 class="text-xl font-bold text-slate-800">测试支付</h1>
      <p v-if="paybackHint" class="text-sm text-amber-800 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2">
        {{ paybackHint }}
      </p>

      <div v-if="!pageReady" class="text-sm text-slate-500">加载中…</div>

      <template v-else-if="!isLoggedIn">
        <p class="text-sm text-slate-600">请先登录后再使用测试支付（将跳转 Stripe 测试收银台）。</p>
        <a
          href="/chat"
          class="inline-flex text-sm font-medium text-emerald-600 hover:text-emerald-700 underline"
        >
          前往聊天页登录
        </a>
      </template>

      <template v-else>
        <section class="space-y-2 text-sm border-b border-slate-100 pb-4">
          <h2 class="font-semibold text-slate-800">当前账号套餐</h2>
          <div><span class="text-slate-500">邮箱</span>：{{ userStore.userEmail || '—' }}</div>
          <div><span class="text-slate-500">套餐类型</span>：{{ planModeLabel }}</div>
          <div v-if="userStore.userMxPlan">
            <span class="text-slate-500">傲游映射</span>：{{ userStore.userMxPlan }}
          </div>
          <div><span class="text-slate-500">订阅状态</span>：{{ subStatusLabel }}</div>
          <div v-if="userStore.userPlanEndtime">
            <span class="text-slate-500">到期</span>：{{ formatPlanEndTime(userStore.userPlanEndtime) }}
          </div>
        </section>

        <section class="space-y-3">
          <h2 class="font-semibold text-sm text-slate-800">测试套餐（plan key 以 _test 结尾）</h2>
          <p class="text-xs text-slate-500">
            创建支付链接时会在请求体中附带 <code class="font-mono">test: true</code>。
          </p>
          <p v-if="usedPlanListFallback" class="text-xs text-amber-700">
            当前环境未从 /pay/plans 解析到测试套餐，已使用文档中的默认 key。
          </p>
          <label class="block text-xs text-slate-500">选择套餐</label>
          <select
            v-model="selectedKey"
            class="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm bg-white"
          >
            <option v-for="p in testPlanOptions" :key="p.key" :value="p.key">
              {{ p.name }}（{{ p.key }}）
            </option>
          </select>
          <button
            type="button"
            class="w-full py-2.5 rounded-lg bg-emerald-600 text-white text-sm font-medium hover:bg-emerald-700 disabled:opacity-50 disabled:cursor-not-allowed"
            :disabled="paying || !selectedKey"
            @click="goPay"
          >
            {{ paying ? '正在创建支付链接…' : '跳转测试收银台' }}
          </button>
        </section>
      </template>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue';
import { useRoute } from 'vue-router';
import { useI18n } from 'vue-i18n';
import { useUserStore, useUserSettingsStore } from '@/stores/userStores.js';
import { useGlobalParamentStore } from '@/stores/globalParamentStores.js';
import { userGetInfo } from '@/manages/userManager.js';
import { subscribePlan, getSubscriptionInfo } from '@/services/planServices.js';
import { toast } from '@/manages/toast.js';
import { formatApiErrorMessage } from '@/utils/utils.js';

const { t, locale } = useI18n();
const route = useRoute();
const userStore = useUserStore();
const userSettingsStore = useUserSettingsStore();
const globalParamentStore = useGlobalParamentStore();

const pageReady = ref(false);
const isLoggedIn = ref(false);
const paying = ref(false);
const testPlanOptions = ref([]);
const usedPlanListFallback = ref(false);
const selectedKey = ref('');

const FALLBACK_TEST_KEYS = [
  'uugpt_basic_test',
  'uugpt_basic_yearly_test',
  'uugpt_pro_test',
  'uugpt_pro_yearly_test',
];

const PLAN_META = new Set(['code', 'error', 'err', 'msg', 'message']);

function isPlanRecord(v) {
  return (
    v != null &&
    typeof v === 'object' &&
    !Array.isArray(v) &&
    ('name' in v || 'price' in v || 'mode' in v)
  );
}

function catalogFromObject(obj) {
  if (!obj || typeof obj !== 'object' || Array.isArray(obj)) return {};
  return Object.fromEntries(
    Object.entries(obj).filter(([k, v]) => !PLAN_META.has(k) && isPlanRecord(v)),
  );
}

function extractPlanCatalog(raw) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return {};
  const candidates = [
    catalogFromObject(raw),
    raw.result && typeof raw.result === 'object' && !Array.isArray(raw.result)
      ? catalogFromObject(raw.result)
      : {},
    raw.plans && typeof raw.plans === 'object' && !Array.isArray(raw.plans)
      ? catalogFromObject(raw.plans)
      : {},
    raw.data && typeof raw.data === 'object' && !Array.isArray(raw.data)
      ? catalogFromObject(raw.data)
      : {},
  ];
  for (const c of candidates) {
    if (Object.keys(c).length) return c;
  }
  return {};
}

const paybackHint = computed(() => {
  const p = route.query.payback;
  if (p === '0') return '支付流程已完成回跳（success）。';
  if (p === '1') return '已取消支付并回跳（cancel）。';
  return '';
});

const planModeLabel = computed(() => {
  const m = userStore.userPlanMode;
  if (m === 'pro') return 'Pro';
  if (m === 'basic') return 'Basic';
  return 'Free';
});

const subStatusLabel = computed(() => {
  const s = userStore.userSubStatus;
  if (s === 'paid') return '已付费';
  if (s === 'cancelled') return '已取消续费';
  return s ? String(s) : '—';
});

function formatPlanEndTime(endtime) {
  if (!endtime) return '';
  const date = new Date(Number(endtime) * 1000);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleDateString(locale.value, {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
}

async function loadTestPlans() {
  usedPlanListFallback.value = false;
  try {
    const raw = await getSubscriptionInfo();
    const catalog = extractPlanCatalog(raw);
    const entries = Object.entries(catalog)
      .filter(([k]) => /_test$/i.test(k))
      .map(([key, v]) => ({ key, name: (v && v.name) || key }))
      .sort((a, b) => a.key.localeCompare(b.key));
    if (entries.length) {
      testPlanOptions.value = entries;
      return;
    }
  } catch {
    // 使用兜底列表
  }
  usedPlanListFallback.value = true;
  testPlanOptions.value = FALLBACK_TEST_KEYS.map((key) => ({ key, name: key }));
}

function pickPaymentUrl(response) {
  if (!response || typeof response !== 'object') return '';
  return (
    response.url ||
    response.payment_url ||
    (response.data && (response.data.payment_url || response.data.url)) ||
    ''
  );
}

async function goPay() {
  if (!selectedKey.value || paying.value) return;
  paying.value = true;
  try {
    const lang = userSettingsStore.language || 'en';
    const origin = typeof window !== 'undefined' ? window.location.origin : '';
    const successUrl = `${origin.replace(/\/$/, '')}/test-pay?payback=0`;
    const cancelUrl = `${origin.replace(/\/$/, '')}/test-pay?payback=1`;
    const response = await subscribePlan(selectedKey.value, successUrl, cancelUrl, lang, {
      test: true,
    });
    const paymentUrl = pickPaymentUrl(response);
    if (paymentUrl) {
      window.location.href = paymentUrl;
      return;
    }
    toast.error(t('ERR.CONNECTION_FAILED', { default: 'Connection failed' }));
  } catch (error) {
    if (error.type === 'api') {
      const errorMsg = formatApiErrorMessage(error.message?.msg || error.message, t);
      toast.error(errorMsg);
    } else {
      toast.error(t('ERR.CONNECTION_FAILED', { default: 'Connection failed' }));
    }
  } finally {
    paying.value = false;
  }
}

onMounted(async () => {
  globalParamentStore.isLoading = false;

  try {
    await userGetInfo();
    isLoggedIn.value = true;
  } catch {
    isLoggedIn.value = false;
  }

  await loadTestPlans();
  if (testPlanOptions.value.length && !selectedKey.value) {
    selectedKey.value = testPlanOptions.value[0].key;
  }

  pageReady.value = true;
});
</script>
