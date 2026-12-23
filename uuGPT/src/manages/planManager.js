import { useChatStore } from '@/stores/chatStores.js';
import { useUserStore,useUserSettingsStore } from '@/stores/userStores.js';

import { useGlobalParamentStore } from '@/stores/globalParamentStores.js';
import { toast } from '@manages/toast.js';
import { getSubscriptionInfo, cancelSubscription, subscribePlan as subscribePlanService, getAiLimit as getLimit } from '@/services/planServices.js';
import i18n from '@/i18n/index.js'
import { formatApiErrorMessage } from '@/utils/utils.js';

let globalParamentStore = null;
let userStore = null;
let chatStore = null;
let userSettingsStore = null;
function getStores() {
    if (!globalParamentStore) {
        globalParamentStore = useGlobalParamentStore();
        userStore = useUserStore();
        chatStore = useChatStore();
        userSettingsStore = useUserSettingsStore();
    }
    return { globalParamentStore, userStore, chatStore };
}


export async function getPlansInfo(){
    getStores();
    try {
        let data = await getSubscriptionInfo();
        chatStore.plansInfo = data;
    } catch (error) {
        if (error.type === 'api') {
            const errorMsg = formatApiErrorMessage(error.message?.msg || error.message, i18n.global.t);
            toast.error(errorMsg);
        } else {
            toast.error(i18n.global.t('ERR.CONNECTION_FAILED', { default: 'Connection failed' }));
        }
    }
}

export async function cancel(){
    getStores();
    try {
        let data = await cancelSubscription();
        //cancel接口返回没有code，所以单独处理
        // 接口返回格式: {result: {msg: "done", sub_id: "..."}}
        const message = i18n.global.t('pricing.cancelPlanSucces');
        toast.success(message);
        return data;
    } catch (error) {
        if(error.type === 'api') {
            toast.error(i18n.global.t('pricing.cancelPlanFailed'));
        }
        return Promise.reject(error);
    }
}

export async function subscribePlan(plan, successUrl, cancelUrl, lang){
    getStores();
    try {
        let data = await subscribePlanService(plan, successUrl, cancelUrl, lang);
        window.location.href = data.url;
        return data;
    } catch (error) {
        if(error.type === 'api') {
            const errorMsg = formatApiErrorMessage(error.message?.msg || error.message, i18n.global.t);
            toast.error(errorMsg);
        } else {
            toast.error(i18n.global.t('ERR.CONNECTION_FAILED', { default: 'Connection failed' }));
        }
        return Promise.reject(error);
    }
}

export async function getAiLimit() {
    getStores();
    try {
        let data = await getLimit();
        data = data.result;
        chatStore.limitInfo = {
            free: {
                did:data.free.did,
                cheapTokens:data.free.cheap?.tokens||0,
                normalTokens:data.free.normal?.tokens||0,
                expensiveTokens:data.free.expensive?.tokens||0,
                calls:data.free.calls,
            },
            basic: {
                did:data.basic.did,
                cheapTokens:data.basic.cheap?.tokens||0,
                normalTokens:data.basic.normal?.tokens||0,
                expensiveTokens:data.basic.expensive?.tokens||0,
                calls:data.basic.calls,
            },
            pro: {
                did:data.pro.did,
                cheapTokens:data.pro.cheap?.tokens||0,
                normalTokens:data.pro.normal?.tokens||0,
                expensiveTokens:data.pro.expensive?.tokens||0,
                calls:data.pro.calls,
            },
        };
    } catch (error) {
        return Promise.reject(error);
    }
}