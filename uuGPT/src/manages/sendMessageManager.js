import { sendMessageToServer } from "@/services/messageSenderServices.js";
import { useChatStore } from "@/stores/chatStores.js";
import { useGlobalParamentStore } from "@/stores/globalParamentStores.js";
import { useUserStore,useUserSettingsStore } from "@/stores/userStores.js";
import { eventBus,EventTypes } from "./eventManager.js";
import i18n from "@/i18n/index.js";
import { formatApiErrorMessage } from '@/utils/utils.js';

// var sse_source = null;
let userStore = null;
let userSettingsStore = null;
let chatStores = null;
let globalParamentStore = null;

function getStores(){
    if(!userStore){
        userStore = useUserStore();
        userSettingsStore = useUserSettingsStore();
        chatStores = useChatStore();
        globalParamentStore = useGlobalParamentStore();
    }
}
export async function sendMessage(cid,userMessage, model,pid,isShared=false,shareMessages=[]){
    getStores();
    globalParamentStore.isStreaming = true;
    let payload = {
        model: model,
        system: i18n.global.t('aisystem2'),
        message: {
            role: "user",
            content: userMessage,
        },
        did: globalParamentStore.browser_signature,
        lan: userSettingsStore.language,
        cid:cid,
        pid:pid,
    };
    if(isShared)payload.messages = processShareMessage(shareMessages);
    
    chatStores.current_message_list.push({
        role: "user",
        content: userMessage,
        cid: cid,
        pid: '',
        mid: '',
        tm: 0,
        model: model
    });
    let sseConnection = {userMsg:userMessage,assistantMsg:'',source:null,isNewChat:!!globalParamentStore.isNewchat,cid:cid,model:model};
    let sse_source = await sendMessageToServer(payload);
    sse_source.addEventListener("message", (e) => {
        sse_source.resetTimeout();
        let data = e.data;
        let msg_err = checkMessageError(data);
        if(msg_err){

            handleMessageEnd(cid,msg_err,true);
            closeStream(cid);
            return;
        }
        let msg_info = checkMessageEnd(data);
        if(msg_info){

            handleMessageEnd(cid,msg_info);
            closeStream(cid);
            return;
        }
        sseConnection.assistantMsg += data;
        if(chatStores.current_chat_id == cid){
            chatStores.current_receiving_message = sseConnection.assistantMsg.replace(/\\n/g, '\r\n');
        }
    });
    sse_source.addEventListener("error", (e) => {
        // 检查是否是超时错误（包括524 Cloudflare超时错误）
        let errorResult = null;
        // 尝试从多个可能的位置获取HTTP状态码
        const statusCode = e.target?.xhr?.status || e.detail?.status || e.status || e.statusCode;
        
        // 如果是自定义超时错误
        if(e.detail?.type === 'timeout'){
            errorResult = { msg: 'ERR_API_TIMEOUT' };
        }
        // 如果是HTTP 524错误（Cloudflare超时）或其他超时相关的状态码
        else if(statusCode === 524 || statusCode === 504 || statusCode === 408){
            errorResult = { msg: 'ERR_API_TIMEOUT' };
        }
        // 如果错误详情中有消息
        else if(e.detail?.msg){
            errorResult = { msg: e.detail?.msg };
        }
        // 其他情况视为未知错误
        else{
            errorResult = {msg:'ERR_UNKNOWN'};
        }
        handleMessageEnd(cid, errorResult, true);
        closeStream(cid);  
    });
    sse_source.addEventListener("close", (e) => {

        globalParamentStore.isStreaming = false;
        chatStores.sseConnections.delete(cid);
    })
    chatStores.current_receiving_message = '';
    sseConnection.source = sse_source;
    chatStores.sseConnections.set(cid, sseConnection);
    
    if(globalParamentStore.isNewchat){
        eventBus.emit(EventTypes.NEW_CHAT_START,cid);
        globalParamentStore.isNewchat = false;
    }
}

function handleMessageEnd(cid,result,isError=false){
    getStores();
    const session = chatStores.sseConnections.get(cid);
    const isNewChat = session.isNewChat;
    const model = session.model;
    let msgListLength = chatStores.current_message_list.length;
    let userMsgPid = msgListLength > 2 ? chatStores.current_message_list[msgListLength - 2].mid : 0;
    let userMsg = {
        role: "user",
        content: session.userMsg,
        cid: cid,
        pid: userMsgPid,
        mid: result?.pid||0,
        tm: result?.tm||0,
        model: model
    };
    let assistantMsg ={
        role: "assistant",
        content: session.assistantMsg.replace(/\\n/g, '\r\n'),
        cid: cid,
        pid: result?.pid||0,
        mid: result?.mid||0,
        tm: result?.tm||0,
        model: model,
        error_code:result?.msg || '0'
    };
    // if(isError) assistantMsg.error_code = result?.msg||'unknown error';
    
    if(isNewChat){
        eventBus.emit(EventTypes.NEW_CHAT_END, {error:isError, cid:cid, name:result?.name||'' });
        chatStores.messages4chat_list.set(cid, [...chatStores.current_message_list,userMsg,assistantMsg]);
    }else{
        chatStores.messages4chat_list.get(cid).push(userMsg,assistantMsg);
    }

    if(chatStores.current_chat_id == cid){
        chatStores.current_message_list.pop();
        chatStores.current_message_list.push(userMsg,assistantMsg);
        chatStores.current_receiving_message = null;
    }

}

function checkMessageError(msg){
    if (msg.substring(0, 5) == "[ERR]") {
        let msg_info = JSON.parse(msg.substring(5, msg.length));
        return {
            code: msg_info.code,
            msg: msg_info.msg
        }
    }
    return false;
}

function checkMessageEnd(msg){
    if (msg.substring(0, 6) == "[DONE]") {
        let msg_info = JSON.parse(msg.substring(6, msg.length));
        return {
            mid: msg_info.mid+'',
            cid: msg_info.cid+'',
            tm: msg_info.tm+'',
            pid: msg_info.pid+'',
            name:msg_info.name+'',
        }
    }
    return false;
}

function getSharedMessages(){
    return [];
}

export function stopStreaming(cid){

    handleMessageEnd(cid,null,true);
    closeStream(cid);
}
function closeStream(cid){
    getStores();
    try{
        const session = chatStores.sseConnections.get(cid);
        if(session){
            session.source.clearTimeout();
            session.source.close();
            chatStores.sseConnections.delete(cid);
        }
    }catch(e){
        // Error handling
    }finally{
        if(chatStores.current_chat_id == cid){globalParamentStore.isStreaming = false};
    }

}
//把shareMessage处理成payload需要的格式
function processShareMessage(shareMessage){
    let payoladMessage = [];
    for(let i = 0; i < shareMessage.length; i++){
        payoladMessage.push({
            role: shareMessage[i].role,
            content: shareMessage[i].content,
            mid: Date.now() + i,
        });
    }
    return payoladMessage;
}
