import service from '@/services/request';

//获取会话列表
export function getChatList(uid){
    // console.log('getChatList',service);
    return service.get('/ai/conv/list',{
        params: {
            uid: uid
        }
    });
}
//获取消息列表
export function getMessagesList(cid){
    return service.get('/ai/conv/get',{
        params: {
            cid: cid
        }
    });
}

//更新会话信息
export function updateChatInfo(cid, name = '', model = '') {
    let params = { cid: cid };
    if(name !== ''){
        params.name = name;
    }
    if(model !== ''){
        params.model = model;
    }
    return service.post('/ai/conv/update',params);
}

//删除会话
export function deleteChat(cid){
    return service.get('/ai/conv/delete',{
        params: {
            cid: cid
        }
    });
}

//删除消息
export function deleteMessage(cid,mid,toEnd = false){
    return service.get('/ai/msg/delete',{
        params:{
            cid: cid,
            mid: mid,
            toEnd: toEnd
        }
    })
}

export function shareMessages(mids){
    return service.post('ai/msg/share',{
        
            mids: mids
        
    })
}

export function getShareShortUrl(url){
    return service.post('ai/shortenUrl',{
        
            url: url
        
    })
}

export function getShareMessages(mids){
    return service.post('ai/msg/getShared',{
            mids: mids
    })
}

export function getAiModelList(){
    return service.get('/ai/models');
}