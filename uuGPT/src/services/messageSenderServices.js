import { SSE } from "sse.js";
import i18n from "@/i18n";
SSE.prototype.timeoutId = null;
SSE.prototype.resetTimeout = function () {
    if (this.timeoutId) {
        clearTimeout(this.timeoutId);
    }
    this.timeoutId = setTimeout(() => {
        this.timeoutId = null;
        //抛出超时异常 - 使用 CustomEvent 而不是 Event
        const errorEvent = new CustomEvent('error', {
            detail: {
                type: 'timeout',
                message: 'Timeout'
            }
        });
        this.dispatchEvent(errorEvent);
        this.close();
    }, 20 * 1000);
};
SSE.prototype.clearTimeout = function(){
    if (this.timeoutId) {
        clearTimeout(this.timeoutId);
    }
    this.timeoutId = null;
}
const baseUrl = import.meta.env.VITE_APP_BASE_API;
const url = `${baseUrl}ai/stream2`;
const framedUrl = `${baseUrl}ai/stream`;

export async function sendMessageToServer(payload,isFramed=false) {
    let sse_source = new SSE(isFramed ? framedUrl : url, {
        headers: {
            "Content-Type": "application/json",
        },
        method: "POST",
        payload: JSON.stringify(payload),
        withCredentials: true,
    });
    return sse_source;
}
