import { defineStore } from 'pinia'
import { ref } from 'vue'


export const useGlobalParamentStore = defineStore('globalParamentStores', () => {
    const isLogin = ref(false);//登录状态
    const isGuest = ref(false);//是否是游客
    const browser_signature = ref('');//浏览器签名
    const isLoading = ref(true);//是否正在加载
    const isLoading_getChatList = ref(true);//是否正在加载会话列表
    const isLoading_getMessagesList = ref(true);//是否正在加载消息列表
    const isLoading_getUserInfo = ref(false);//是否正在加载用户信息
    const isLoading_isStreaming = ref(false);//是否正在流式传输
    const isLoading_modelList = ref(false);//是否正在加载模型列表   
    const isLoading_pricing = ref(false);//是否正在加载价格列表
    const isMaxthon = ref(false);//是否是Maxthon浏览器
    const isNewchat = ref(false);//是否是新会话
    const isMobile = ref(false);//是否是移动端
    const isTouchDevice = ref(false);//是否是触屏设备
    const isShareOn = ref(false);//是否是分享模式
    const isShowInstallPrompt = ref(false);//是否显示安装提示
    function reset(){
        isLogin.value = false;
        isGuest.value = false;
    }

    return {
        isLogin,
        isGuest,
        isLoading,
        isLoading_getChatList,
        isLoading_getMessagesList,
        isLoading_getUserInfo,
        isLoading_isStreaming,
        isLoading_modelList,
        isLoading_pricing,
        isNewchat,
        isMaxthon,
        isMobile,
        isTouchDevice,
        isShareOn,
        isShowInstallPrompt,
        reset
    }
}, {
    persist: {
        key: 'globalParamentStores',    // 自定义存储 key
        storage: localStorage,   // 使用 localStorage
        pick: [
            'isLogin',
            'isGuest',
            'isShowInstallPrompt',
        ],
    }
})