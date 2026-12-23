import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import Cookies from 'js-cookie';
export const useUserStore = defineStore('user', () => {
    // userID
    const userID = ref('')
    // email
    const userEmail = ref('')
    // 用户头像
    const userAvatar = ref('')
    //用户订阅状态
    const userSubStatus = ref('');
    // 会员类型
    const userPlanMode = ref('free')
    // 订阅类型
    const userSubMode = ref('free')
    // freeToken
    const used_FreeTokens = ref(0)
    // normalToken
    const used_NormalTokens = ref(0)
    // expensiveToken
    const used_ExpensiveTokens = ref(0)
    // 会员时长
    const userPlanStartTime = ref(0)
    // 会员结束时间（秒级时间戳）
    const userPlanEndtime = ref(0)
    // 下次扣款时间（秒级时间戳）
    const userNextPayTime = ref(0)
    // 傲游侧套餐映射：mplus | mpro | ''
    const userMxPlan = ref('')
    // 折算展示天数：非 mplus/mpro 时由 userGetInfo 用 endTime/nextPayTime 推算；傲游映射用户恒为 0（成功页不展示）
    const userPlanConvertedDays = ref(0)
    //设备数限制
    const deviceLimit = computed(() => {
        const plan = userPlanMode.value
        if (/free/i.test(plan)) {
            return 2
        }
        if (/basic/i.test(plan)) {
            return 5
        }
        if (/pro/i.test(plan)) {
            return 10
        }
        return 2 // 默认返回免费用户的设备数量
    })
    function reset(){
        userID.value = '';
        userEmail.value = '';
        userAvatar.value = '';
        userPlanMode.value = 'uugpt_free';
        userSubMode.value = 'free';
        used_FreeTokens.value = 0;
        used_NormalTokens.value = 0;
        used_ExpensiveTokens.value = 0;
        userPlanEndtime.value = 0;
        userNextPayTime.value = 0;
        userMxPlan.value = '';
        userPlanConvertedDays.value = 0;
    }
    return {
        userID,
        userEmail,
        userAvatar,
        userPlanMode,
        userSubMode,
        userSubStatus,
        used_FreeTokens,
        used_NormalTokens,
        used_ExpensiveTokens,
        userPlanEndtime,
        userNextPayTime,
        userMxPlan,
        userPlanConvertedDays,
        deviceLimit,
        reset
    }
}, {
    persist: {
        key: 'userStores',    // 自定义存储 key
        storage: localStorage,   // 使用 localStorage
        pick: [
            'userID',
            'userEmail',
            'userAvatar',
            'userPlanMode',
            'userSubMode',
            'userSubStatus',
            'used_FreeTokens',
            'used_NormalTokens',
            'used_ExpensiveTokens',
            'userPlanEndtime',
            'userNextPayTime',
            'userMxPlan',
        ],
    }
})

export const useUserSettingsStore = defineStore('userSettings', () => {
    const language = ref('')
    const sendKey = ref('Enter')
    const lineBreakKey = ref('Shift+Enter')
    const defaultFontSize = ref('')
    const defaultModel = ref('')
    function reset(){
        sendKey.value = 'Enter';
        lineBreakKey.value = 'Shift+Enter';
        defaultFontSize.value = '';
        defaultModel.value = '';
    }
    return {
        language,
        sendKey,
        lineBreakKey,
        defaultFontSize,
        defaultModel,
        reset
    }
}, {
    persist: {
        key: 'userSettingsStore',    // 自定义存储 key
        storage: localStorage,   // 使用 localStorage
        pick: ['language', 'sendKey', 'lineBreakKey', 'defaultFontSize', 'defaultModel'],
    }
})