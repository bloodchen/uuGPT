import { useGlobalParamentStore } from '@/stores/globalParamentStores.js';
import { useFramedStore } from '@/stores/framedStores.js';
import { sendMessageToServer } from '@/services/messageSenderServices.js';
import { toast } from '@manages/toast.js';
import i18n from '@/i18n/index.js'
import { formatApiErrorMessage } from '@/utils/utils.js';

let framedStore = null;
let currentSseSource = null;

export function closeCurrentStream() {
    if(currentSseSource){
        currentSseSource.close();
        currentSseSource = null;
    }
    framedStore.isStreaming = false;
    framedStore.messages[framedStore.messages.length-1].isDone = true;
}

function getStores() {
    if (!framedStore) {
        framedStore = useFramedStore();
    }
    return { framedStore };
}

// 检查消息是否是错误消息
function checkMessageError(msg){
    if (msg && msg.substring(0, 5) == "[ERR]") {
        try {
            let msg_info = JSON.parse(msg.substring(5, msg.length));
            return {
                code: msg_info.code,
                msg: msg_info.msg
            };
        } catch (e) {
            // Failed to parse error message
            return {
                code: 'unknown',
                msg: 'Unknown error'
            };
        }
    }
    return false;
}

export async function sendMessage(msg,index=-1){
    
    getStores();
    framedStore.isStreaming = true;
    let userMsg = {
        role: "user",
        content:msg,
        isDone:true,
    }
    let assistantMsg = {
        role: "assistant",
        content: "",
        isDone:false,
    }
    // let mIndex = -1;
    // if(index==-1){
    //     framedStore.messages.push(userMsg,assistantMsg);
    //     mIndex = framedStore.messages.length-1;
    // }else{
        
    //     framedStore.messages[index-1] = userMsg;
    //     framedStore.messages[index] = assistantMsg;
    //     mIndex = index;
    // }

    framedStore.messages.push(userMsg);
    const payload = {messages:[{ role: "system", content: i18n.global.t('aisystem')},...framedStore.messages]};

    let sse_source = await sendMessageToServer(payload,true);
    currentSseSource = sse_source;
    framedStore.messages.push(assistantMsg);
    let mIndex = framedStore.messages.length-1;
    sse_source.addEventListener("message",(e)=>{
        let data = e.data;
        if(data=="[DONE]"){
            framedStore.isStreaming = false;
            framedStore.messages[mIndex].isDone = true;
            return;
        }
        // 检查是否是错误消息
        let msg_err = checkMessageError(data);
        if(msg_err){
            // 处理错误消息
            if(currentSseSource){
                currentSseSource.close();
                currentSseSource = null;
            }
            framedStore.isStreaming = false;
            framedStore.messages[mIndex].isDone = true;
            // 可以在这里显示错误提示
            if(msg_err.msg){
                const errorMsg = formatApiErrorMessage(msg_err.msg, i18n.global.t);
                toast.error(errorMsg);
            }
            return;
        }
        framedStore.messages[mIndex].content += data.replace(/\\n/g, '\r\n');
    });
    sse_source.addEventListener("error",(e)=>{
        // 检查是否是超时错误（包括524 Cloudflare超时错误）
        // 尝试从多个可能的位置获取HTTP状态码
        const statusCode = e.target?.xhr?.status || e.detail?.status || e.status || e.statusCode;
        let errorMsg = null;
        
        // 如果是自定义超时错误
        if(e.detail?.type === 'timeout'){
            errorMsg = i18n.global.t('ERR.API_TIMEOUT');
        }
        // 如果是HTTP 524错误（Cloudflare超时）或其他超时相关的状态码
        else if(statusCode === 524 || statusCode === 504 || statusCode === 408){
            errorMsg = i18n.global.t('ERR.API_TIMEOUT');
        }
        // 如果有错误消息，显示toast
        if(errorMsg){
            toast.error(errorMsg);
        }
        
        if(currentSseSource){
            currentSseSource.close();
            currentSseSource = null;
        }
        framedStore.isStreaming = false;
        framedStore.messages[mIndex].isDone = true;
        return;
    });
    sse_source.addEventListener("close",(e)=>{
        currentSseSource = null;
        framedStore.isStreaming = false;
        framedStore.messages[mIndex].isDone = true;
        return;
    });
}