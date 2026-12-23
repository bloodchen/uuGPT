/** @typedef {'mplus' | 'mpro' | ''} MxPlan */

const MX_TIER = { mplus: 1, mpro: 2 };

/**
 * `GET /user/info` 的 `plan.mxPlan` 可能缺省；仅识别 mplus/mpro，其余一律视为无映射。
 * @param {*} value `plan.mxPlan` 原值
 * @returns {'' | 'mplus' | 'mpro'}
 */
export function normalizeMxPlanFromApi(value) {
  if (value == null || value === '') return '';
  const s = String(value).trim().toLowerCase();
  if (s === 'mplus' || s === 'mpro') return s;
  return '';
}

/**
 * Numeric tier for UUGPT plan mode (for display comparison with mxPlan).
 * @param {string} planMode
 * @returns {number}
 */
export function uugptTierFromPlanMode(planMode) {
  const p = (planMode || '').toString().toLowerCase();
  if (p.includes('pro')) return 2;
  if (p.includes('basic')) return 1;
  return 0;
}

/**
 * Equivalent UUGPT tier for Maxthon bundle plan key.
 * @param {string} mxPlan
 * @returns {number}
 */
export function mxEquivTier(mxPlan) {
  const k = (mxPlan || '').toString().toLowerCase();
  if (k === 'mpro') return MX_TIER.mpro;
  if (k === 'mplus') return MX_TIER.mplus;
  return -1;
}

/**
 * Show Maxthon-specific labels/badges when mxPlan is present and same tier as UUGPT (not strictly higher UUGPT).
 * @param {string} userPlanMode
 * @param {string} mxPlan
 * @returns {boolean}
 */
export function showMaxthonPlanBranding(userPlanMode, mxPlan) {
  const equiv = mxEquivTier(mxPlan);
  if (equiv < 0) return false;
  const u = uugptTierFromPlanMode(userPlanMode);
  return u === equiv;
}

/**
 * Whether checkout should hide credit-preview in upgrade modal (server-side proration for mx bundles).
 * @param {string} mxPlan
 * @returns {boolean}
 */
export function shouldHideMxCreditPreview(mxPlan) {
  const k = (mxPlan || '').toString().toLowerCase();
  return k === 'mplus' || k === 'mpro';
}

/**
 * @param {string} origin window.location.origin
 * @param {string|number} payback 0 success, 1 cancel
 * @param {string} mxPlan from userStore.userMxPlan
 * @returns {string} full success/cancel URL for payment redirect
 */
const MAXTHON_VIP_ZH = 'https://www.maxthon.com/zh/vip-new';
const MAXTHON_VIP_EN = 'https://www.maxthon.com/en/vip-new';

/** 傲游会员管理页：中文界面走 zh，其余走 en */
export function maxthonVipManageUrl(localeOrLang) {
  const s = (localeOrLang || 'en').toString().toLowerCase();
  if (s.startsWith('zh')) return MAXTHON_VIP_ZH;
  return MAXTHON_VIP_EN;
}

export function buildPricingPayUrl(origin, payback, mxPlan) {
  const base = (origin || '').replace(/\/$/, '');
  const u = new URL(`${base}/pricing`);
  u.searchParams.set('payback', String(payback));
  const k = (mxPlan || '').toString().toLowerCase();
  if (k === 'mplus' || k === 'mpro') {
    u.searchParams.set('mx_plan', k);
  }
  return u.toString();
}
