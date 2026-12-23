import * as userServices from '@/services/userServices.js';
import { toast } from '@manages/toast.js';
import i18n from '@/i18n/index.js'
import { useUserStore, useUserSettingsStore } from '@/stores/userStores.js';
import { useGlobalParamentStore } from '@/stores/globalParamentStores.js';
import { sha256 } from 'js-sha256';
import { clearAllCache } from '@/utils/avatarManager.js';
import { useChatStore } from '@/stores/chatStores.js';
import { formatApiErrorMessage } from '@/utils/utils.js';
import { normalizeMxPlanFromApi } from '@/utils/mxPlanUtils.js';
let userStore = null;
let userSettingsStore = null;
let globalParamentStore = null;
let chatStore = null;

function getStores() {
    if (!userStore) {
        userStore = useUserStore();
        userSettingsStore = useUserSettingsStore();
        globalParamentStore = useGlobalParamentStore();
        chatStore = useChatStore();
    }
    return { userStore, userSettingsStore, globalParamentStore, chatStore };
}


//游客模式注册
export async function userRegister() {
    getStores();
    try {
        let data =await userServices.signupWithEmail();
        globalParamentStore.isGuest = true;
        globalParamentStore.isLogin = false;
        userStore.userID = data.uid;
    } catch (error) {
        toast.error(i18n.global.t('login.registerError'));
        return Promise.reject(error.message);
    }
}

export async function userGetInfo() {
    getStores();
    try {
        let [data, settingsData] = await Promise.all([userServices.getUserInfo(), userServices.getUserSettingsData()]);
        userStore.userID = data.result.uid;
        userStore.userEmail = data.result.email;
        const userInfo = data.result.info;
        const settingsInfo = settingsData.data;
        const userPlan = data.result.plan;

        // 获得用户头像
        const userAvatar = userInfo.avatar;
        if(userAvatar && userAvatar != ''){
            userStore.userAvatar = userAvatar;
        }

        
        if(userPlan){
            const planName = userPlan.name;
            userStore.userPlanMode = planName.includes('pro')?'pro':planName.includes('basic')?'basic':'free';
            userStore.userSubStatus = userPlan.status;
            if(userPlan.endTime){
                userStore.userPlanEndtime = userPlan.endTime;
            }
            if(planName != 'free'){
                if(planName && Date.now() < userPlan.endTime * 1000){
                    let plan = planName.toLowerCase();
                    if(plan.includes('monthly')){
                                userStore.userSubMode = 'monthly';
                            }else if(plan.includes('yearly')){
                                userStore.userSubMode = 'yearly';
                            }
                }
            }
            if(userPlan.nextPayTime){
                userStore.userNextPayTime = userPlan.nextPayTime;
            }
            userStore.userMxPlan = normalizeMxPlanFromApi(userPlan.mxPlan);
            // 傲游 mplus/mpro：支付成功页不展示折算天数，此处固定为 0
            const mxKey = userStore.userMxPlan;
            if (mxKey === 'mplus' || mxKey === 'mpro') {
                userStore.userPlanConvertedDays = 0;
            } else {
                const endT = Number(userPlan.endTime);
                const nextT = Number(userPlan.nextPayTime);
                if (Number.isFinite(endT) && Number.isFinite(nextT) && endT > nextT) {
                    userStore.userPlanConvertedDays = Math.max(0, Math.floor((endT - nextT) / 86400));
                } else {
                    userStore.userPlanConvertedDays = 0;
                }
            }
            // 傲游组合多为月付：若 plan 名未带周期且存在 mxPlan，默认按月展示定价分支
            if (userStore.userMxPlan) {
                const pl = (planName || '').toLowerCase();
                if (pl && pl !== 'free' && !pl.includes('monthly') && !pl.includes('yearly')) {
                    userStore.userSubMode = 'monthly';
                }
            }
        } else {
            userStore.userMxPlan = '';
            userStore.userPlanConvertedDays = 0;
        }
        if (settingsInfo.sendkey) userSettingsStore.sendKey = settingsInfo.sendkey;
        if (settingsInfo.linebreakkey) userSettingsStore.lineBreakKey = settingsInfo.linebreakkey;
        if (settingsInfo.language) userSettingsStore.language = settingsInfo.language;
        if(settingsInfo.defaultFontSize) userSettingsStore.defaultFontSize = settingsInfo.defaultFontSize;
        if(settingsInfo.defaultModel) userSettingsStore.defaultModel = settingsInfo.defaultModel;
        if (settingsInfo.tokens) {
            userStore.used_FreeTokens = settingsInfo.tokens.cheap;
            userStore.used_NormalTokens = settingsInfo.tokens.normal;
            userStore.used_ExpensiveTokens = settingsInfo.tokens.expensive;
            userStore.userPlanStartTime = settingsInfo.tmStart;
        }
        globalParamentStore.isGuest = false;
        globalParamentStore.isLogin = true;
        // console.log(userStore);
    } catch (error) {
        if (error.type === 'api') {
            const errorMsg = formatApiErrorMessage(error.message?.msg || error.message, i18n.global.t);
            toast.error(errorMsg);
        }
        return Promise.reject(error);
    }
}

export function userLogout() {
    getStores();
    // localStorage.removeItem('globalParamentStores');
    // localStorage.removeItem('userStores');
    // localStorage.removeItem('chatStores');
    // localStorage.removeItem('userSettingsStore');
    chatStore.reset();
    userStore.reset();
    userSettingsStore.reset();
    globalParamentStore.reset();
    // 清理头像缓存
    clearAllCache().catch(() => {
        // Failed to clear avatar cache
    });
    setTimeout(() => {
        document.cookie = 'uugpt_ut=; expires=Thu, 01 Jan 1970 00:00:00 UTC; domain=.uugpt.com; path=/;';
        window.location.reload();
    }, 500);
}

export function userLogin(){
    try {
        userServices.userLoginWithOTT();
    } catch (error) {
        toast.error(i18n.global.t('login.loginError'));
        return Promise.reject(error.message);
    }

}
//自动登录
export async function autoLogin() {
    getStores();
    globalParamentStore.isLoading_getUserInfo = true;
    try {
        await userGetInfo();
        return Promise.resolve();
    } catch (error) {
        return Promise.reject(error);
    }
    finally {
        globalParamentStore.isLoading_getUserInfo = false;
    }
}

export async function updateUserSettings() {
    getStores();
    try {
        await userServices.updateUserSettingsData({
            sendkey: userSettingsStore.sendKey,
            linebreakkey: userSettingsStore.lineBreakKey,
            language: userSettingsStore.language,
            defaultFontSize: userSettingsStore.defaultFontSize,
            defaultModel: userSettingsStore.defaultModel,
        });
    } catch (error) {
        return Promise.reject(error);
    }
}

//如果遨游浏览器已经登录，且没有登录其他账户的情况下自动登录遨游
export async function autoLoginWithMaxthon(mxtoken) {
    userServices.loginWithMaxthon();
    return;
    getStores();
    globalParamentStore.isLoading_getUserInfo = true;
    try {
        let mxProfileData = await userServices.getMaxthonUserInfo(mxtoken);
        userServices.loginWithMaxthon();
        userStore.userAvatar.value = mxProfileData.avatar_url == "" ? "" : mxProfileData.avatar_url;
        userStore.userEmail.value = mxProfileData.email;
        userStore.userType.value = 'maxthon';
        await userGetInfo();
        return Promise.resolve();
    } catch (error) {
        if (error.type === 'api') {
            const errorMsg = formatApiErrorMessage(error.message?.msg || error.message, i18n.global.t);
            toast.error(errorMsg);
        }
        return Promise.reject(error);
    } finally {
        globalParamentStore.isLoading_getUserInfo = false;
    }
}

//废弃：
export async function userLoginWithEmail(email, password) {
    password = passwordHash(password);
    try {
        let data = await userServices.loginWithEmail(email, password);
        userStore.userID = data.uid;
    } catch (error) {
        if (error.type === 'api') {
            const errorMsg = formatApiErrorMessage(error.message?.msg || error.message, i18n.global.t);
            toast.error(errorMsg);
        }
        return Promise.reject(error.message);
    }
}
//废弃：
export async function userLoginWithMaxthon() {
    globalParamentStore.isLoading_getUserInfo = true;
    const params = new URLSearchParams(window.location.search);
    params.set("mxcallback", "mxcallback");
    const newUrl = encodeURI(
        `https://${window.location.hostname}${window.location.pathname}?${params.toString()}${window.location.hash}`,
    );
    let targetUrl = `https://my.maxthon.com/auth/login?redirect=${newUrl}`;
    location.href = targetUrl;
}
//废弃：
export async function userLoginWithGoogle_verify_google_token(token) {
    try {
        const data = await userServices.verifyGoogleToken(token);
    } catch (error) {
        if (error.type === 'api') {
            toast.error(i18n.global.t('login.loginError'));
        }
        return Promise.reject(error.message);
    }

}

//废弃：
export async function userCheckEmail(email) {
    try {
        let data = await userServices.checkEmail(email);
        return data.exist;
    } catch (error) {
        return Promise.reject(error);
    }
}

//废弃：
export async function userSendForgetPasswordVcode(email) {
    try {
        let data = await userServices.sendForgetEmailCode(email);
        return data;
    } catch (error) {
        return Promise.reject(error.message);
    }
}
//废弃：
export async function userSendRigisterVcode(email, code_id) {
    try {
        let data = await userServices.sendEmailVerifyCode(email, code_id);
        return data;
    } catch (error) {
        if (error.type === 'api') {
            const errorMsg = formatApiErrorMessage(error.message?.msg || error.message, i18n.global.t);
            toast.error(errorMsg);
        }
        return Promise.reject(error.message);
    }
}

//废弃：
export async function userVerifyRigisterVcode(code, code_id) {
    try {
        let data = await userServices.verifyEmailVerifyCode(code, code_id);
        return data;
    } catch (error) {
        if (error.type === 'api') {
            const errorMsg = formatApiErrorMessage(error.message?.msg || error.message, i18n.global.t);
            toast.error(errorMsg);
        }
        return Promise.reject(error.message);
    }
}

//废弃：
export async function userResetPassword(email, password, verifyCode) {
    try {
        let data = await userServices.resetPasswordWithEmail(email, passwordHash(password), verifyCode);
        return data;
    } catch (error) {
        if (error.type === 'api') {
            const errorMsg = formatApiErrorMessage(error.message?.msg || error.message, i18n.global.t);
            toast.error(errorMsg);
        }
        return Promise.reject(error.message);
    }
}

//废弃
function passwordHash(str) {
    return sha256(str).toString();
}