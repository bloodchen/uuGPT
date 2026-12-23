import { getChatList, getAiModelList,
    getMessagesList, updateChatInfo, deleteChat, deleteMessage, shareMessages, getShareShortUrl, getShareMessages } from '@/services/chatServices.js';
import { useChatStore } from '@/stores/chatStores.js';
import { useUserStore, useUserSettingsStore } from '@/stores/userStores.js';
import { useGlobalParamentStore } from '@/stores/globalParamentStores.js';
import { toast } from '@manages/toast.js';
import i18n from '@/i18n/index.js'
import { formatApiErrorMessage } from '@/utils/utils.js';

let globalParamentStore = null;
let userStore = null;
let chatStore = null;
let userSettingsStore = null;
export async function initData(share=null) {
    getStores();
    createNewChat();
    if(share){
        await getSharedMessages(share);
        globalParamentStore.isLoading_getMessagesList = false;
    }
    if(!globalParamentStore.isLogin && !globalParamentStore.isGuest){
        globalParamentStore.isLoading_getChatList = false;
        if(!share)globalParamentStore.isLoading_getMessagesList = false;
        return;
    }
    getChatListData().finally(() => {
        globalParamentStore.isLoading_getChatList = false;
    })
    globalParamentStore.isLoading_getMessagesList = false;


    // if (!globalParamentStore.isLogin && !globalParamentStore.isGuest && !share) {
    //     globalParamentStore.isLoading_getChatList = false;
    //     globalParamentStore.isLoading_getMessagesList = false;
    //     createNewChat();
    //     return
    // };
    // getChatListData().then().finally(() => {
    //     globalParamentStore.isLoading_getChatList = false;
    // });
    // if(share){
    //     createNewChat();
    //     getSharedMessages(share).finally(() => {
    //         globalParamentStore.isLoading_getMessagesList = false;
    //     });
        
    // }else if (chatStore.chat_list.length > 0) {
    //     if(chatStore.current_chat_id === '' || chatStore.chat_list.find(item => item.cid == chatStore.current_chat_id) === undefined){
    //         createNewChat();
    //         globalParamentStore.isLoading_getChatList = false;
    //     }
    //     getMessagesListData(chatStore.current_chat_id).finally(() => {
    //         globalParamentStore.isLoading_getMessagesList = false;
    //     });
    // }else{
    //     createNewChat();
    //     globalParamentStore.isLoading_getChatList = false;
    // }
}

export async function getChatListData() {
    getStores();
    try {
        let data = await getChatList(userStore.userID);
        let chatlist = [];
        for (let i = 0; i < data.result.length; i++) {
            let chat = data.result[i];
            chatlist.push({
                cid: chat.cid,
                name: chat.name,
                tm: chat.tm,
                ai: chat.ai,
                model: chat.model,
            });
        }
        chatlist.sort((a, b) => b.tm - a.tm);
        chatStore.chat_list = chatlist;
        return Promise.resolve();
    } catch (error) {
        if (error.type === 'api') {
            const errorMsg = formatApiErrorMessage(error.message?.msg || error.message, i18n.global.t);
            toast.error(errorMsg);
        }
        return Promise.reject(error.message);
    } finally {
    }
}

export async function getMessagesListData(cid) {
    getStores();
    try {
        let data = await getMessagesList(cid);
        let messageslist = [];
        for (let i = 0; i < data.result.length; i++) {
            let message = data.result[i];
            messageslist.push({
                mid: message.mid,
                cid: message.cid,
                pid: message.pid,
                tm: message.tm,
                ai: message.ai,
                model: message.model,
                role: message.message.role,
                content: message.message.content.replace(/\\n/g, '\r\n'),
            });
        }
        chatStore.messages4chat_list.set(cid, [...messageslist]);
        if(chatStore.current_chat_id == cid){
            chatStore.current_message_list = [...messageslist];
        }
        return Promise.resolve();
    } catch (error) {
        if (error.type === 'api') {
            const errorMsg = formatApiErrorMessage(error.message?.msg || error.message, i18n.global.t);
            toast.error(errorMsg);
        }
        return Promise.reject(error.message);
    } finally {
    }
}

export async function switchChat(cid) {
    getStores();
    globalParamentStore.isLoading_getMessagesList = true;
    chatStore.current_chat_id = cid;
    chatStore.current_receiving_message = null;
    globalParamentStore.isNewchat = false;
    globalParamentStore.isShareOn = false;
    //根据cid获取会话的ai和模型
    let chat = chatStore.chat_list.find(item => item.cid === cid);
    // chatStore.current_chat_ai = chat.ai;
    chatStore.current_chat_model = chat.model;
    try {
        if (chatStore.messages4chat_list.has(cid)) {
            chatStore.current_message_list = [...chatStore.messages4chat_list.get(cid)];
        }else{
            await getMessagesListData(cid);
        }
        if(chatStore.sseConnections.has(cid)){
            globalParamentStore.isStreaming = true;
        }else{
            globalParamentStore.isStreaming = false;
            chatStore.current_receiving_message = null;
        }

    } catch (error) {
        return Promise.reject(error.message);
    }finally{
        globalParamentStore.isLoading_getMessagesList = false;
    }

}

export async function createNewChat() {
    if(globalParamentStore.isNewchat) {
        toast.show(i18n.global.t("app.alreadyNewChat", { default: "Already in a new chat" }));
    }
    getStores();
    globalParamentStore.isNewchat = true;
    //获取当前时间戳
    chatStore.current_chat_id = String(new Date().getTime());
    chatStore.current_message_list = [];
    chatStore.current_receiving_message = null;
    if(userSettingsStore.defaultModel !== ''){
        chatStore.default_chat_model = userSettingsStore.defaultModel;
    }
    chatStore.current_chat_model = chatStore.default_chat_model+'';
    globalParamentStore.isLoading_getMessagesList = false;
    return Promise.resolve();
}

export async function getNewMessageTitle(cid) {
    getStores();
    try {
        let data = await getChatList(userStore.userID);
        // console.log('data',data.result,tempCid,newCid,);
        let newchatInfo = data.result.find(item => item.cid == cid);
        
        if (!newchatInfo) {
            toast.error(i18n.global.t("app.chatInfoNotFound", { default: "Chat Info Not Found" }));
            return Promise.resolve();
        }
        
        // 找到并更新聊天项
        const chatItem = chatStore.chat_list.find(item => item.cid === cid);
        if (chatItem) {
            chatItem.name = newchatInfo.name;
            chatItem.ai = newchatInfo.ai;
            chatItem.model = newchatInfo.model;
            chatItem.tm = newchatInfo.tm;
        }
        return Promise.resolve();
    } catch (error) {
        if (error.type === 'api') {
            const errorMsg = formatApiErrorMessage(error.message?.msg || error.message, i18n.global.t);
            toast.error(errorMsg);
        }
        return Promise.reject(error.message);
    } finally {
    }
}

export async function deleteMessageData(cid,mid,toEnd=false){
    getStores();
    try {
        await deleteMessage(cid, mid, toEnd);
        //删除消息后，更新消息列表,如果toEnd为true，则删除当前消息及之后所有消息（包括上一条用户消息）
        let messageslist = chatStore.messages4chat_list.get(cid);
        const index = messageslist.findIndex(item => item.mid === mid);
        if(index === -1) return; // 如果找不到消息，直接返回
        
        if(toEnd){
            // 删除从上一排用户消息开始到结尾的所有消息
            const startIndex = index > 0 ? index - 1 : index;
            messageslist = messageslist.slice(0, startIndex);
        }else{
            // 删除当前消息和上一条用户消息
            if(index > 0){
                // 有上一条消息，删除两条
                messageslist = messageslist.filter((item, i) => i !== index && i !== index - 1);
            }else{
                // 没有上一条消息，只删除当前消息
                messageslist = messageslist.filter(item => item.mid !== mid);
            }
        }
        // 统一更新消息列表
        chatStore.current_message_list = [...messageslist];
        chatStore.messages4chat_list.set(cid, messageslist);
        toast.success(i18n.global.t("app.deleteSuccess", { default: "Deleted" }));
    } catch (error) {
        toast.error(i18n.global.t("app.deleteFailure", { default: "Delete Failure" }));
        return Promise.reject(error.message);
    }
}

export async function deleteChatData(cid){
    getStores();
    try {
        await deleteChat(cid);
        chatStore.chat_list = chatStore.chat_list.filter(item => item.cid !== cid);
        chatStore.messages4chat_list.delete(cid);
        if(chatStore.current_chat_id == cid){
            chatStore.current_chat_id = chatStore.chat_list[0].cid;
            createNewChat();
        }
        toast.success(i18n.global.t("app.deleteSuccess", { default: "Deleted" }));
    } catch (error) {
        toast.error(i18n.global.t("app.deleteFailure", { default: "Delete Failure" }));
        return Promise.reject(error.message);
    }
}

export async function renameChat(cid,name){
    getStores();
    try {
        await updateChatInfo(cid,name);
        chatStore.chat_list.find(item => item.cid === cid).name = name;
        toast.success(i18n.global.t("app.renameSuccess", { default: "Renamed" }));
    } catch (error) {
        toast.error(i18n.global.t("app.renameFailure", { default: "Rename Failure" }));
        return Promise.reject(error.message);
    }
}

export async function updateChatModel(cid, model){
    getStores();
    // 新建会话未完成初始化时，没有有效的 cid，直接退出即可
    if(!cid){
        return;
    }
    try {
        await updateChatInfo(cid, '', model);
        const chat = chatStore.chat_list.find(item => item.cid === cid);
        if(chat){
            chat.model = model;
        }
    } catch (error) {
        return Promise.reject(error.message);
    }
}

export async function getShortUrl(mids){
    try {
        let shareLink = `${window.location.origin}${window.location.pathname}#share=${mids.join(',')}`; // 生成分享链接
        let data = await getShareShortUrl(shareLink);
        return data.result;
    } catch (error) {
        if (error.type === 'api') {
            const errorMsg = formatApiErrorMessage(error.message?.msg || error.message, i18n.global.t);
            toast.error(errorMsg);
        }
        return Promise.reject(error.message);
    }
}

//通知分享的消息
export async function notifyShareMessages(mids){
    try {
        await shareMessages(mids);
    } catch (error) {
        if (error.type === 'api') {
            const errorMsg = formatApiErrorMessage(error.message?.msg || error.message, i18n.global.t);
            toast.error(errorMsg);
        }
        return Promise.reject(error.message);
    }
}

export async function getSharedMessages(mids){
    try {
        let data = await getShareMessages(mids);
        let messageslist = [];
        for (let i = 0; i < data.length; i++) {
            let message = data[i];
            messageslist.push({
                mid: message.mid,
                cid: message.cid,
                pid: message.pid,
                tm: message.tm,
                ai: message.ai,
                model: message.model,
                role: message.message.role,
                content: message.message.content.replace(/\\n/g, '\r\n'),
            });
        }
        chatStore.current_message_list = [...messageslist];
    } catch (error) {
        if (error.type === 'api') {
            const errorMsg = formatApiErrorMessage(error.message?.msg || error.message, i18n.global.t);
            toast.error(errorMsg);
        }
        return Promise.reject(error.message);
    }
}

export async function getAiModels(){
    getStores();
    try {
        let data = await getAiModelList();
        // console.log('getAiModels',data);
        let list = data['models'];
        let aiModels = new Map();
        let sortBy = ['GPT', 'Claude', 'Gemini', 'Deepseek', 'Qwen'];
        //遍历list，将list中的模型添加到chatStore.aiModelList中
        Object.keys(list).forEach(key => {
            let models = list[key];
             Object.keys(models).forEach(modelNameKey => {
                let aiName = modelNameKey.split(' ')[0];
                let modelName = modelNameKey;
                // 检查 aiName 是否存在且不为空
                if(!aiName || aiName.trim() === '')return; // 跳过无效的模型名称
                if(modelNameKey.includes('*')){
                    chatStore.default_chat_model = models[modelNameKey];
                    if(userSettingsStore.defaultModel === ''){
                        userSettingsStore.defaultModel = models[modelNameKey];
                    }
                    //删除字符串中的*
                    modelName = modelName.replace('*', '');
                }
                let modelInfo = {
                    model : models[modelNameKey],
                    modelName : modelName,
                    aiName : aiName,
                    type : key,
                    iconName : 'Icon'+aiName.charAt(0).toUpperCase() + aiName.slice(1).toLowerCase(),
                    company : models[modelNameKey] ? models[modelNameKey].split(':')[0] : '',
                };
                if(aiModels.has(aiName)){
                    aiModels.get(aiName).push(modelInfo);
                }else{
                    aiModels.set(aiName, [modelInfo]);
                }
            });


        });
        //按照sortBy,对aiModels进行键值排序
        let sortedAiModels = new Map();
        sortBy.forEach(aiName => {
            sortedAiModels.set(aiName, aiModels.get(aiName));
        });
        chatStore.aiModelList = [];
        for(let [aiName, models] of sortedAiModels){
            for(let model of models){
                chatStore.aiModelList.push(model);
                // chatStore.limitInfo.value[model.type].push(model.model);
            }
        }
    } catch (error) {
        if (error.type === 'api') {
            const errorMsg = formatApiErrorMessage(error.message?.msg || error.message, i18n.global.t);
            toast.error(errorMsg);
        }
        return Promise.reject(error.message);
    }
}

function getStores() {
    if (!globalParamentStore) {
        globalParamentStore = useGlobalParamentStore();
        userStore = useUserStore();
        chatStore = useChatStore();
        userSettingsStore = useUserSettingsStore();
    }
    return { globalParamentStore, userStore, chatStore };
}

// 获取今天的开始时间戳
function getTodayStart() {
    return new Date().setHours(0, 0, 0, 0);
}

// 获取昨天的开始时间戳
function getYesterdayStart() {
    const today = getTodayStart();
    return today - 24 * 60 * 60 * 1000;
}

// 获取本周开始时间戳（周一）
function getWeekStart() {
    const today = new Date();
    const day = today.getDay();
    const diff = today.getDate() - day + (day === 0 ? -6 : 1); // 调整周一开始
    return new Date(today.setDate(diff)).setHours(0, 0, 0, 0);
}

// 获取本月开始时间戳
function getMonthStart() {
    const today = new Date();
    return new Date(today.getFullYear(), today.getMonth(), 1).getTime();
}