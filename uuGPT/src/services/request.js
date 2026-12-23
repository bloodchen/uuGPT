import axios from 'axios'
import i18n from '@/i18n/index.js'
import { toast } from '@manages/toast.js';
import { useUserStore, useUserSettingsStore } from '@/stores/userStores';
import { useGlobalParamentStore } from '@/stores/globalParamentStores';
// const {t} = useI18n();
// const globalParamentStore = useGlobalParamentStore();
const service = axios.create({
    baseURL: import.meta.env.VITE_APP_BASE_API, // 基础URL
    timeout: 30000, // 请求超时时间
    withCredentials: true,
})


// 统一网络异常处理函数
function handleNetworkError(error) {
    const err = {};
    
    // 检查HTTP状态码（524是Cloudflare超时错误，504是网关超时，408是请求超时，也应归类为超时）
    const statusCode = error.response?.status || error.status;
    if (statusCode === 524 || statusCode === 504 || statusCode === 408 || error.code === 'ECONNABORTED') {
        err.type = 'timeout'
        toast.error(i18n.global.t('ERR.API_TIMEOUT'))
    } else if (statusCode >= 500) {
        // 服务器错误
        err.type = 'server'
        toast.error(i18n.global.t('ERR.UNKNOW_NETWORKERROR', { default: 'Server error, please try again later' }))
    } else if (statusCode >= 400) {
        // 客户端错误（4xx）
        err.type = 'client'
        toast.error(i18n.global.t('ERR.CONNECTION_FAILED'))
    } else {
        err.type = 'network'
        toast.error(i18n.global.t('ERR.CONNECTION_FAILED'))
    }
    err.message = error.message;
    return Promise.reject(err);
}

// 请求拦截器：动态设置 baseURL
service.interceptors.request.use(
    config => {
        // 在拦截器中调用 store（此时 Pinia 已经初始化）
        try {
            // 根据用户区域动态设置 baseURL
            if (window.location.host.includes('hk')) {
                const cnApiUrl = import.meta.env.VITE_APP_BASE_API_CN || import.meta.env.VITE_APP_BASE_API;
                config.baseURL = cnApiUrl;
            }
        } catch (error) {
            // 如果获取 store 失败，使用默认 baseURL
        }

        return config;
    },
    error => {
        return Promise.reject(error);
    }
)






service.interceptors.response.use(
    response => {
        const { code, error, err } = response.data;
        // 如果 code 存在且不等于 '0'，则失败
        if (code && code !== '0') {
            return Promise.reject({ type: 'api', message: response.data });
        }
        // 如果 error 或 err 存在，则失败
        if (error || err) {
            return Promise.reject({ type: 'api', message: response.data });
        }
        // 否则成功
        return response.data;
    },
    error => handleNetworkError(error)
)

export default service