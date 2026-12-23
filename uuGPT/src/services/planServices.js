import service from '@/services/request';

/**
 * @param {object} [options]
 * @param {boolean} [options.test] 为 true 时 body 附带 test:true，供后端生成测试支付链接（与 _test 套餐 key 配合使用）
 */
export function subscribePlan(plan, successUrl, cancelUrl, lang, options) {
    const body = {
        plan: plan,
        success_url: successUrl,
        cancel_url: cancelUrl,
        lang: lang,
    };
    if (options?.test === true) {
        body.test = true;
    }
    return service.post('/pay/createPaymentUrl', body);
}

export function getSubscriptionInfo() {
    return service.get('/pay/plans');
}

export function cancelSubscription() {
    return service.get('/pay/cancelPlan');
}

export function getAiLimit() {
    return service.get('/ai/limit/');
}